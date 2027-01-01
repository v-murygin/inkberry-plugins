// OpenHolidays has public and school holidays with their names in several languages, but for some
// 35 countries only and not always for the next year. Nager.Date has the public holidays of 200.
const OPEN = "https://openholidaysapi.org";
const NAGER = "https://nagerholidays.com/api/v3";

// Nager.Date writes each name in English and in the language of the country. These are the countries
// whose own names fit the language of the panel.
const OWN_NAMES = {
  de: ["AT", "CH", "DE", "LI"],
  es: ["AR", "BO", "CL", "CO", "CR", "CU", "DO", "EC", "ES", "GT", "HN", "MX", "NI", "PA", "PE", "PY", "SV", "UY", "VE"],
  fr: ["FR", "MC"],
  it: ["IT", "SM"],
  nl: ["NL"],
  pl: ["PL"],
  pt: ["BR", "PT"],
  ru: ["RU"],
  tr: ["TR"],
  zh: ["CN"],
};
// What people write for a country whose two letters are others.
const SHORT = { uk: "GB", "great britain": "GB", england: "GB", scotland: "GB", wales: "GB", usa: "US", "czech republic": "CZ", turkey: "TR" };
const ENOUGH = 3;
const MOST = 12;

export async function load({ now, settings, panel }) {
  const language = (panel.language ?? "en").slice(0, 2);
  const today = new Date(now);
  const from = iso(today);
  const to = iso(new Date(today.getFullYear() + 1, today.getMonth(), today.getDate()));
  const wish = { country: (settings.country ?? "").trim(), region: (settings.region ?? "").trim() };

  const known = await ask(`${OPEN}/Countries`);
  const country = await countryOf(wish.country || panel.region, known);
  const open = known.find((one) => one.isoCode === country.code);

  let place = open ? textOf(open.name, language) : country.name;
  let region = null;
  if (wish.region && open) region = await regionOf(wish.region, country.code, language);
  if (region) place = region.name;

  let publicDays = [];
  let school = [];
  if (open) {
    const about = `countryIsoCode=${country.code}&languageIsoCode=${language.toUpperCase()}&validFrom=${from}&validTo=${to}`;
    const inRegion = region?.subdivision ? `&subdivisionCode=${encodeURIComponent(region.subdivision)}` : "";
    const inGroup = region?.group ? `&groupCode=${encodeURIComponent(region.group)}` : inRegion;
    const everywhere = (day) => day.nationwide;
    publicDays = (await ask(`${OPEN}/PublicHolidays?${about}${inRegion}`))
      .filter((day) => day.type === "Public" && (inRegion || everywhere(day)))
      .map((day) => simple(day, language));
    if (settings.school) {
      school = (await ask(`${OPEN}/SchoolHolidays?${about}${inGroup}`))
        .filter((day) => day.type === "School" && (inGroup || everywhere(day)))
        .map((day) => simple(day, language));
    }
  }
  if (publicDays.length < ENOUGH) {
    const code = open ? region?.subdivision : codeOf(wish.region, country.code);
    const more = await nager(country.code, code, language, today.getFullYear(), from, to);
    if (more.length > publicDays.length) publicDays = more;
    if (!open && code) place = `${country.name}, ${code.slice(3)}`;
  }
  return {
    place: wish.country || wish.region ? place : "",
    public: inOrder(publicDays),
    school: inOrder(school),
  };
}

async function countryOf(typed, known) {
  const text = SHORT[plain(typed ?? "")] ?? typed;
  if (!text) throw new Error("write a country in the settings, such as DE or Germany");
  const open = known.find((one) => same(one.isoCode, text) || one.name.some((name) => same(name.text, text)));
  if (open) return { code: open.isoCode };
  const other = (await ask(`${NAGER}/AvailableCountries`)).find((one) => same(one.countryCode, text) || same(one.name, text));
  if (!other) throw new Error(`there is no country "${text}"; write its English name or its two letters, such as DE`);
  return { code: other.countryCode, name: other.name };
}

// A region by its code, its short code or its name in any language. Some countries have their school
// holidays by groups of schools, such as the communities of Belgium.
async function regionOf(text, country, language) {
  const regions = await ask(`${OPEN}/Subdivisions?countryIsoCode=${country}`);
  const all = regions.flatMap(function inner(one) { return [one, ...(one.children ?? []).flatMap(inner)]; });
  const fits = (one) => [one.code, one.isoCode, one.shortName, ...(one.name ?? []).map((name) => name.text)].some((name) => name && same(name, text));
  const region = all.find(fits);
  if (region) return { subdivision: region.code, name: textOf(region.name, language) };

  const groups = await ask(`${OPEN}/Groups?countryIsoCode=${country}`);
  const found = groups.filter(fits);
  if (found.length === 1) {
    const [group] = found;
    const around = all.find((one) => group.code.startsWith(`${one.code}-`));
    return { group: group.code, subdivision: around?.code, name: textOf((around ?? group).name, language) };
  }
  const names = [...regions.map((one) => one.shortName), ...groups.map((one) => one.code)].join(", ");
  throw new Error(names ? `there is no region "${text}" in ${country}; write one of these: ${names}` : `${country} has no regions here; leave the region empty`);
}

function codeOf(text, country) {
  if (!text) return undefined;
  const code = text.toUpperCase().replace(`${country}-`, "");
  if (!/^[A-Z0-9]{1,3}$/.test(code)) throw new Error(`write the region as a code, such as ${country}-XX`);
  return `${country}-${code}`;
}

async function nager(country, region, language, year, from, to) {
  const answers = await Promise.all([year, year + 1].map((one) => fetch(`${NAGER}/PublicHolidays/${one}/${country}`)));
  const failed = answers.find((answer) => !answer.ok);
  if (failed) throw new Error(`the service for public holidays answered ${failed.status}`);
  const days = (await Promise.all(answers.map((answer) => answer.json()))).flat().filter((day) => day.types.includes("Public"));
  // In some countries, such as Great Britain, a day of the whole country lists all its parts.
  const parts = new Set(days.flatMap((day) => day.counties ?? []));
  const isOwn = OWN_NAMES[language]?.includes(country);
  return days
    .filter((day) => day.global || !day.counties || day.counties.length === parts.size || (region && day.counties.includes(region)))
    .filter((day) => day.date >= from && day.date <= to)
    .map((day) => {
      const name = isOwn ? day.localName : day.name;
      const clean = name.replace(/\s*\(Tentative Date\)/i, "");
      return { start: day.date, end: day.date, name: clean, about: clean !== name };
    });
}

function simple(day, language) {
  return { start: day.startDate, end: day.endDate, name: textOf(day.name, language), about: (day.tags ?? []).includes("Provisional") };
}

// The same holidays may stand twice, and several days off in a row as one entry for each of them.
function inOrder(days) {
  const sorted = days.toSorted((a, b) => (a.start + a.end < b.start + b.end ? -1 : 1));
  const result = [];
  for (const day of sorted) {
    const before = result.findLast((one) => one.name === day.name);
    if (before && before.start === day.start && before.end === day.end) continue;
    if (before && day.start === day.end && before.end === dayBefore(day.start)) before.end = day.end;
    else result.push({ ...day });
  }
  return result.slice(0, MOST);
}

function dayBefore(date) {
  return new Date(Date.parse(`${date}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
}

function textOf(names, language) {
  const of = (code) => names.find((one) => one.language.toLowerCase() === code)?.text;
  return of(language) ?? of("en") ?? names[0].text;
}

const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const same = (a, b) => plain(a) === plain(b);

function iso(date) {
  const two = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

async function ask(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`the service for holidays answered ${answer.status}`);
  return answer.json();
}
