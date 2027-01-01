// Finds the town by its name, and then high and low water there: in the United States from the
// nearest station of NOAA, elsewhere from the sea level that Open-Meteo calculates for each hour.
const SEA = "https://marine-api.open-meteo.com/v1/marine";
const STATIONS = "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/tidepredstations.json";
const PREDICTIONS = "https://api.tidesandcurrents.noaa.gov/api/prod/datagetter";
const AMERICAN = ["US", "PR", "VI", "GU", "AS", "MP"];
const MILES = 25;
const WAVE = 0.05; // metres between high and low water, below which it is only weather
const TIDE = 0.15; // what high and low water usually differ by, where the sea has tides
const MINUTE = 60000;
const DAY = 1440 * MINUTE;

export async function load({ settings, panel, now }) {
  const town = await find(settings.town, panel.language.split("-")[0]);
  const station = AMERICAN.includes(town.country_code) ? await nearest(town) : null;
  const { tides, lacks } = station ? { tides: await predicted(station, now) } : await calculated(town, now);
  if (lacks) return { town: town.title, lacks };

  // `at` counts minutes from the first midnight, so that the page can draw without clocks and zones.
  const midnights = [0, 1, 2, 3].map((after) => {
    const date = new Date(now);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + after).valueOf();
  });
  const at = (time) => Math.round((time - midnights[0]) / MINUTE);
  return {
    town: town.title,
    station: station?.name ?? null,
    days: midnights.slice(0, 3).map((from, n) => ({ from: text(from), to: text(midnights[n + 1]), at: at(from), length: at(midnights[n + 1]) - at(from) })),
    tides: tides.map(({ time, height, high }) => ({ time: text(time), at: at(time), height: Math.round(height * 100) / 100, high })),
  };
}

async function nearest({ latitude, longitude }) {
  const { stationList } = await ask("NOAA", STATIONS, { lat: latitude, lon: longitude, radius: MILES });
  const [station] = (stationList ?? []).sort((one, other) => one.distance - other.distance);
  return station ? { id: station.stationId, name: station.etidesStnName || station.name } : null;
}

async function predicted(station, now) {
  const date = (days) => new Date(new Date(now).valueOf() + days * DAY).toISOString().slice(0, 10).replaceAll("-", "");
  const { predictions, error } = await ask("NOAA", PREDICTIONS, {
    station: station.id,
    begin_date: date(-2),
    end_date: date(4),
    product: "predictions",
    interval: "hilo",
    datum: "MLLW",
    time_zone: "gmt",
    units: "metric",
    format: "json",
  });
  if (!predictions) throw new Error(`NOAA has no tides for ${station.name}: ${error?.message ?? "no answer"}`);
  return predictions.map(({ t, v, type }) => ({ time: Date.parse(`${t.replace(" ", "T")}:00Z`), height: Number(v), high: type.startsWith("H") }));
}

async function calculated({ latitude, longitude }, now) {
  const { hourly } = await ask("Open-Meteo", SEA, {
    latitude,
    longitude,
    hourly: "sea_level_height_msl",
    timeformat: "unixtime",
    past_days: 2,
    forecast_days: 5,
  });
  const hours = hourly.time
    .map((time, n) => ({ time: time * 1000, height: hourly.sea_level_height_msl[n] }))
    .filter(({ height }) => typeof height === "number");
  if (!hours.length) return { lacks: "no_sea" };

  // High and low water lie between the hours: at the top of the curve through the three nearest ones.
  const tides = [];
  for (let n = 1; n < hours.length - 1; n += 1) {
    const [before, its, after] = [hours[n - 1].height, hours[n].height, hours[n + 1].height];
    const high = its > before && its >= after;
    if (!high && !(its < before && its <= after)) continue;
    const shift = (before - after) / (2 * (before - 2 * its + after));
    tides.push({ time: hours[n].time + shift * 60 * MINUTE, height: its - ((before - after) * shift) / 4, high });
  }
  const list = smooth(tides);
  const steps = list.slice(1).map(({ height }, n) => Math.abs(height - list[n].height)).sort((one, other) => one - other);
  return steps[steps.length >> 1] >= TIDE ? { tides: list } : { lacks: "no_tides" };
}

// Of two high waters in a row only the higher one counts, and small waves are none: what goes is always
// the two neighbours that differ least, so that high and low still alternate.
function smooth(tides) {
  const list = [];
  for (const its of tides) {
    const last = list.at(-1);
    if (last?.high !== its.high) list.push(its);
    else if (its.high ? its.height > last.height : its.height < last.height) list[list.length - 1] = its;
  }
  const steps = () => list.slice(1).map(({ height }, n) => Math.abs(height - list[n].height));
  while (Math.min(...steps()) < WAVE) list.splice(steps().indexOf(Math.min(...steps())), 2);
  return list;
}

async function find(typed, language) {
  // "Portland, US (45.52, -122.68)", as the phone proposes the town of the panel. Many towns share a name, and some
  // have another one in each language, so the numbers decide and nobody is asked for the name.
  const [, title, country_code, latitude, longitude] = /^(.+?)(?:, ([A-Z]{2}))? \((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)$/.exec(typed.trim()) ?? [];
  if (title) return { title, country_code, latitude: Number(latitude), longitude: Number(longitude) };
  const [name, ...rest] = typed.split(",").map((part) => part.trim()).filter(Boolean);
  if (!name) throw new Error("type the name of a town by the sea");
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

async function ask(service, address, query) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`);
  if (!answer.ok) throw new Error(`${service} answered ${answer.status}`);
  return answer.json();
}

function text(time) {
  return new Date(time).toISOString().replace(/\.\d+Z$/, "Z");
}
