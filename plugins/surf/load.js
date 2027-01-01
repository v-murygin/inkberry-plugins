// Finds the town by its name, and then asks for the waves before it and for the wind, for each hour of
// today and the next two days.
const WAVES = "https://marine-api.open-meteo.com/v1/marine";
const WIND = "https://api.open-meteo.com/v1/forecast";
const HOUR = 3600000;
const HIGH = 2.5; // metres from which higher waves are no better for most people
const WINDY = 20; // km/h at which the wind halves what the waves are worth
const FLAT = 0.3; // metres below which nobody surfs

export async function load({ settings, panel, now }) {
  const town = await find(settings.town, panel.language.split("-")[0]);
  const query = { latitude: town.latitude, longitude: town.longitude, timeformat: "unixtime", past_days: 1, forecast_days: 4 };
  const [waves, wind] = await Promise.all([
    ask(WAVES, { ...query, hourly: "wave_height,wave_period,wave_direction,sea_surface_temperature" }),
    ask(WIND, { ...query, hourly: "wind_speed_10m,wind_direction_10m,is_day" }),
  ]);
  const winds = new Map(wind.hourly.time.map((time, n) => [time, n]));
  const midnight = (after) => {
    const date = new Date(now);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + after).valueOf();
  };

  const hours = waves.hourly.time
    .map((time, n) => ({
      time: time * 1000,
      wave: waves.hourly.wave_height[n],
      period: waves.hourly.wave_period[n],
      from: waves.hourly.wave_direction[n],
      water: waves.hourly.sea_surface_temperature[n],
      wind: wind.hourly.wind_speed_10m[winds.get(time)] ?? null,
      wind_from: wind.hourly.wind_direction_10m[winds.get(time)] ?? null,
      light: wind.hourly.is_day[winds.get(time)] === 1,
    }))
    .filter(({ time, wave, period }) => time >= midnight(0) && time < midnight(3) && typeof wave === "number" && typeof period === "number");
  if (!hours.length) return { town: town.title, lacks: "no_sea" };
  return {
    town: town.title,
    days: [0, 1, 2].map((after) => ({
      from: text(midnight(after)),
      hours: hours
        .filter(({ time }) => time >= midnight(after) && time < midnight(after + 1))
        .map(({ light, ...hour }, n, day) => ({ ...hour, time: text(hour.time), end: text(hour.time + HOUR), three: three(day.slice(n, n + 3)) })),
    })),
  };
}

// What three hours in a row are worth together, or 0 if it is dark or flat in one of them.
function three(hours) {
  if (hours.length < 3 || hours.some(({ light, wave }) => !light || wave < FLAT)) return 0;
  return Math.round(hours.reduce((sum, hour) => sum + worth(hour), 0) * 10) / 10;
}

// High waves with a long period and little wind are good. Where the beach looks, and so whether the
// wind comes from the land, nobody knows here.
function worth({ wave, period, wind }) {
  return (Math.min(wave, HIGH) * period) / (1 + ((wind ?? 0) / WINDY) ** 2);
}

async function find(typed, language) {
  // "Portland, US (45.52, -122.68)", as the phone proposes the town of the panel. Many towns share a name, and some
  // have another one in each language, so the numbers decide and nobody is asked for the name.
  const [, title, country_code, latitude, longitude] = /^(.+?)(?:, ([A-Z]{2}))? \((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)$/.exec(typed.trim()) ?? [];
  if (title) return { title, country_code, latitude: Number(latitude), longitude: Number(longitude) };
  const [name, ...rest] = typed.split(",").map((part) => part.trim()).filter(Boolean);
  if (!name) throw new Error("type the name of a beach town");
  const { town, regions } = await largest(name, rest, language);
  if (town) return { ...town, title: town.name };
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

async function ask(address, query) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`);
  if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
  return answer.json();
}

function text(time) {
  return new Date(time).toISOString().replace(/\.\d+Z$/, "Z");
}
