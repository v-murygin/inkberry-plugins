// Finds each city by its name, and then asks once for the clocks and the weather of all of them.
const WEATHER = "https://api.open-meteo.com/v1/forecast";
const MOST = 6;

export async function load({ settings, panel }) {
  const wanted = [...new Set(settings.cities.split(/[,;]/).map((name) => name.trim()).filter(Boolean))].slice(0, MOST);
  if (!wanted.length) throw new Error("name a city in the settings, such as Tokyo");
  const language = panel.language.split("-")[0];
  // One load may send 20 requests, and the last one is for the weather.
  const most = Math.floor(19 / wanted.length) - 1;
  const towns = await Promise.all(wanted.map((name) => find(name, language, most)));
  const known = towns.filter(Boolean);
  if (!known.length) throw new Error(`none of these cities is known: ${wanted.join(", ")}`);

  const answer = await ask(WEATHER, {
    latitude: known.map((town) => town.latitude).join(","),
    longitude: known.map((town) => town.longitude).join(","),
    hourly: "temperature_2m,weather_code,is_day",
    timezone: "auto",
    timeformat: "unixtime",
    forecast_hours: 12,
  });
  const places = [answer].flat(); // one alone is no list
  return {
    cities: towns.map((town, at) => {
      if (!town) return { name: wanted[at] };
      const { utc_offset_seconds: offset, hourly } = places[known.indexOf(town)];
      return {
        name: town.name,
        offset: offset / 60,
        hours: hourly.time.map((time, n) => ({
          time,
          temperature: hourly.temperature_2m[n],
          code: hourly.weather_code[n],
          is_day: hourly.is_day[n] === 1,
        })),
      };
    }),
  };
}

// "Portland (Oregon)" is the one in Oregon, "Portland" the largest one.
async function find(typed, language, most) {
  const [, name, where] = /^([^(]+?)\s*(?:\(([^)]*)\)?)?$/.exec(typed) ?? [];
  if (!name) return null;
  return (await largest(name, where?.trim() ? [where.trim()] : [], language, most)).town;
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

async function ask(address, query) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`);
  if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
  return answer.json();
}
