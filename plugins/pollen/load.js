// Finds the town by its name, unless its coordinates stand there, and then asks one of three services what flies there: Open-Meteo, which
// knows six kinds in Europe, Atmospore, which knows many more everywhere and wants a key, or Google, which knows over 65 countries and wants one too.
const EUROPE = "https://air-quality-api.open-meteo.com/v1/air-quality";
const WORLD = "https://pollenapi.com/v1/pollen";
const GOOGLE = "https://pollen.googleapis.com/v1/forecast:lookup";

// Of each service: its list of allergies, the one key that it gets, its levels and who asks it.
const SERVICES = {
  europe: { list: "kind", steps: ["low", "moderate", "high"], load: europe },
  world: { list: "world", key: "atmospore-key", steps: ["low", "moderate", "high", "very-high"], load: world },
  google: { list: "google", key: "google-key", steps: ["very-low", "low", "moderate", "high", "very-high"], load: google },
};

// From how many grains in a cubic metre the European Environment Agency sees the season and its peak.
const LIMITS = { alder: [10, 100], birch: [10, 100], olive: [10, 100], grass: [3, 50], mugwort: [10, 100], ragweed: [3, 50] };

// What Atmospore calls them.
const TREES = {
  alder: "alder", ash: "fraxinus", birch: "birch", "birch-family": "betulaceae", cecropia: "cecropia", chestnut: "castanea",
  cypress: "cypress", elm: "elm", hazel: "hazel", hickory: "hickory", maple: "maple", oak: "oak", olive: "olea", pine: "pine",
  "pine-family": "pinaceae", plane: "platanus", poplar: "populus", spruce: "spruce", willow: "salix",
};
const GRASSES = { grass: "grass_tot", bermuda: "bermuda" };
const WEEDS = { mugwort: "artemisia", nettle: "urtica", pellitory: "parietaria", plantain: "plantago", ragweed: "ambrosia" };
const MOULDS = {
  mould: "mold_tot", alternaria: "alternaria", ascospores: "ascospores", aspergillus: "aspergillus_penicillium",
  basidiospores: "basidiospores", cladosporium: "cladosporium",
};
const KINDS = { ...TREES, ...GRASSES, ...WEEDS, ...MOULDS };

// What Google calls them. Its trees and weeds are also there as a whole.
const GOOGLE_TREES = {
  alder: "ALDER", ash: "ASH", birch: "BIRCH", "cypress-pine": "CYPRESS_PINE", elm: "ELM", hazel: "HAZEL", "japanese-cedar": "JAPANESE_CEDAR",
  "japanese-cypress": "JAPANESE_CYPRESS", juniper: "JUNIPER", maple: "MAPLE", oak: "OAK", olive: "OLIVE", pine: "PINE", poplar: "COTTONWOOD",
};
const GOOGLE_WEEDS = { mugwort: "MUGWORT", ragweed: "RAGWEED" };
const GOOGLE_KINDS = { trees: "TREE", ...GOOGLE_TREES, grass: "GRASS", weeds: "WEED", ...GOOGLE_WEEDS };

// These say again what others say, so they stand on the page only if somebody has chosen them.
const PARTS = ["bermuda", "alternaria", "ascospores", "aspergillus", "basidiospores", "cladosporium"];
const FAMILIES = {
  "birch-family": ["alder", "birch", "hazel"], "pine-family": ["pine", "spruce"], trees: Object.keys(GOOGLE_TREES), weeds: Object.keys(GOOGLE_WEEDS),
};

export async function load({ settings, panel, now }) {
  const service = SERVICES[settings.service];
  const key = settings[service.key];
  const mine = [...new Set([1, 2, 3].map((number) => settings[`${service.list}-${number}`]))].filter((kind) => kind !== "none");
  const town = proposed(settings.town) ?? await find(settings.town, panel.language.split("-")[0]);
  const found = await service.load(town, key, now);
  const dates = [...new Set(Object.values(found).flatMap((days) => days.map(({ date }) => date)))].sort();
  return {
    service: settings.service,
    steps: service.steps,
    town: town.title,
    dates,
    kinds: pick(found, mine, settings.mould).map((kind) => ({
      kind: kind === "cypress" && town.country_code === "JP" ? "cedar" : kind,
      group: group(kind),
      mine: mine.includes(kind),
      days: found[kind] ?? [],
    })),
    problem: dates.length ? null : "place",
    // Atmospore and Google allow to keep a forecast for a day.
    until: service.key ? new Date(Date.parse(now) + 24 * 3600 * 1000).toISOString() : null,
  };
}

function group(kind) {
  if (kind === "trees" || kind in TREES || kind in GOOGLE_TREES) return "tree";
  if (kind in GRASSES) return "grass";
  return kind === "weeds" || kind in WEEDS ? "weed" : "mould";
}

// The kinds of this person, and the others that fly on one of the days.
function pick(found, mine, with_mould) {
  const most = (kind) => Math.max(0, ...(found[kind] ?? []).map(({ level }) => level));
  const others = Object.keys(found).filter((kind) => {
    if (mine.includes(kind) || PARTS.includes(kind) || most(kind) === 0) return false;
    if (kind === "mould") return with_mould;
    return !(FAMILIES[kind] ?? []).some((part) => most(part) >= most(kind));
  });
  return [...mine, ...others];
}

// The highest hour of each day.
async function europe({ latitude, longitude }) {
  const kinds = Object.keys(LIMITS);
  const { hourly, utc_offset_seconds: offset } = await ask("Open-Meteo", EUROPE, {
    latitude,
    longitude,
    hourly: kinds.map((kind) => `${kind}_pollen`).join(","),
    timezone: "auto",
    timeformat: "unixtime",
    forecast_days: 5,
  });
  return Object.fromEntries(kinds.map((kind) => {
    const days = {};
    hourly.time.forEach((time, at) => {
      const number = hourly[`${kind}_pollen`]?.[at];
      if (typeof number !== "number") return;
      const date = new Date((time + offset) * 1000).toISOString().slice(0, 10);
      (days[date] ??= []).push({ time, number });
    });
    // The last day often has only its first hours, which say nothing about it.
    const whole = Object.entries(days).filter(([, hours]) => hours.length >= 20);
    return [kind, whole.map(([date, hours]) => {
      const top = hours.reduce((one, other) => (other.number > one.number ? other : one));
      const number = Math.round(top.number);
      const [moderate, high] = LIMITS[kind];
      const level = number < 1 ? 0 : number >= high ? 3 : number >= moderate ? 2 : 1;
      return { ...day(date, number, level), peak: level ? new Date(top.time * 1000).toISOString() : null };
    })];
  }));
}

// The mean of each day, with the level that Atmospore gives it.
async function world({ latitude, longitude }, key, now) {
  const today = new Date(now); // in the time zone of the panel
  const query = {
    lat: latitude,
    lon: longitude,
    dt: date_of(today.getFullYear(), today.getMonth() + 1, today.getDate()),
    forecast_days: 7,
    species: Object.values(KINDS).join(","),
  };
  const { data } = await ask("Atmospore", WORLD, query, { "x-api-key": key });
  return Object.fromEntries(Object.entries(KINDS).map(([kind, name]) => {
    const days = data.filter(({ species }) => typeof species[name]?.value === "number");
    return [kind, days.map(({ date, species }) => {
      const { value, risk_level } = species[name];
      const number = Math.round(value);
      const level = SERVICES.world.steps.indexOf(risk_level?.replace(/[_ ]/, "-")) + 1;
      if (!level) throw new Error(`Atmospore calls the level of ${name} "${risk_level}"`);
      return { ...day(date, number, number < 1 ? 0 : level, kind in MOULDS), peak: null };
    })];
  }));
}

// The index of each day, from 0 to 5: Google gives no grains.
async function google({ latitude, longitude }, key) {
  const query = { "location.latitude": latitude, "location.longitude": longitude, days: 5, plantsDescription: 0 };
  let days;
  try {
    ({ dailyInfo: days } = await ask("Google", GOOGLE, query, { "X-Goog-Api-Key": key }));
  } catch (error) {
    // It answers 400 for a place that it does not know, and for a wrong key too.
    if (error.message.includes("unavailable for this location")) return {};
    throw error;
  }
  return Object.fromEntries(Object.entries(GOOGLE_KINDS).map(([kind, code]) => [kind, days.flatMap(({ date, pollenTypeInfo = [], plantInfo = [] }) => {
    const its = [...pollenTypeInfo, ...plantInfo].find((one) => one.code === code);
    if (!its) return [];
    // Out of season there is no index.
    const level = its.indexInfo?.value ?? 0;
    return [{ ...day(date_of(date.year, date.month, date.day), level, level), peak: null }];
  })]));
}

function date_of(year, month, day) {
  return [year, month, day].map((number) => String(number).padStart(2, "0")).join("-");
}

// By `rank` the page finds the worst: by level, then by number. Spores are counted in thousands, so their
// number does not compare with that of pollen.
function day(date, number, level, is_mould) {
  return { date, number, level, rank: level * 1e6 + (is_mould ? 0 : Math.min(number, 999999)) };
}

// "Portland, US (45.52, -122.68)", as the phone proposes the town of the panel.
function proposed(typed) {
  const [, name, latitude, longitude] = typed.match(/^(.+) \((-?[\d.]+), (-?[\d.]+)\)$/) ?? [];
  if (!name) return null;
  const country_code = name.match(/, ([A-Z]{2})$/)?.[1];
  return { title: country_code ? name.slice(0, -4) : name, country_code, latitude, longitude };
}

async function find(typed, language) {
  const [name, ...rest] = typed.split(",").map((part) => part.trim()).filter(Boolean);
  if (!name) throw new Error("type the name of a town");
  const { town, regions } = await largest(name, rest, language);
  if (town) return { ...town, title: [town.name, ...rest].join(", ") };
  throw new Error(regions.length ? `"${name}" is not in "${rest.join(", ")}", but in ${regions.join(", ")}` : `no town is called "${name}"`);
}

// The same in every plugin that looks for a town. The search also gives countries and parks, and knows a town only by its names in the
// language that is asked: "Roma" in English is a village. So the largest town counts, and if none is large, other languages are asked too.
async function largest(name, where, language, most = 5) {
  const plain = (text) => (text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const search = async (language) => {
    const answer = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name, count: 20, language })}`);
    if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
    const { results = [] } = await answer.json();
    return results.filter((town) => town.feature_code?.startsWith("PPL"));
  };
  const parts = ["country", "admin1", "admin2"];
  const people = (town) => town?.population ?? 0;
  const best = (lists) => {
    // "Portland, Oregon", "Berlin, US". One answer names Italy and another one Italia, but both give it the same number.
    const areas = where.map((part) => new Set(lists.flat().flatMap((town) => parts.filter((its) => plain(town[its]) === plain(part)).map((its) => town[`${its}_id`]))));
    const fits = (town) => where.every((part, n) => plain(town.country_code) === plain(part) || parts.some((its) => areas[n].has(town[`${its}_id`])));
    // The first can have another name here, as Cologne for "Köln". Of the others only those with just this name count.
    const named = lists.flatMap((towns) => towns.filter(fits).filter((town, nth) => !nth || plain(town.name) === plain(name)));
    return named.sort((a, b) => people(b) - people(a))[0];
  };

  const own = await search(language);
  let town = best([own]);
  if (people(town) < 100000) {
    const others = /[\u0400-\u04ff]/.test(name) ? ["ru", "uk"] : /[\u3400-\u9fff]/.test(name) ? ["zh"] : ["en", "da", "it", "de", "es"];
    town = best([own, ...await Promise.all(others.filter((its) => its !== language).slice(0, most).map(search))]);
  }
  return { town, regions: [...new Set(own.map((its) => its.admin1 ?? its.country))].slice(0, 6) };
}

async function ask(service, address, query, headers = {}) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`, { headers });
  if (answer.ok) return answer.json();
  const why = await answer.json().catch(() => ({}));
  const text = why.error?.message ?? why.error;
  throw new Error(`${service} answered ${answer.status}${text ? `: ${text}` : ""}`);
}
