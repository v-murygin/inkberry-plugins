// Finds the town by its name, and then high and low water there: in the United States from the
// nearest station of NOAA, elsewhere from the sea level that Open-Meteo calculates for each hour.
const TOWNS = "https://geocoding-api.open-meteo.com/v1/search";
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
  const tides = station ? await predicted(station, now) : await calculated(town, now);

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

async function calculated({ latitude, longitude, title, country }, now) {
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
  if (!hours.length) throw new Error(`there is no sea at ${[title, country].filter(Boolean).join(", ")}`);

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
  if (!(steps[steps.length >> 1] >= TIDE)) throw new Error(`the sea at ${title} has hardly any tides`);
  return list;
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
  const [name, ...rest] = typed.split(",").map((part) => part.trim()).filter(Boolean);
  if (!name) throw new Error("type the name of a town by the sea");
  const search = async (language) => (await ask("Open-Meteo", TOWNS, { name, count: 20, language })).results ?? [];
  const results = await search(language);
  if (!results.length) throw new Error(`no town is called "${name}"`);
  if (!rest.length) return { ...results[0], title: results[0].name };
  // "Portland, Maine", "Brighton, GB"
  const fits = (town) => rest.every((part) => [town.country_code, town.country, town.admin1, town.admin2].some((its) => its?.toLowerCase() === part.toLowerCase()));
  let found = results.find(fits);
  // The answer names the region in the language of the panel, and people often type it in English.
  if (!found && language !== "en") {
    const same = (await search("en")).find(fits);
    found = results.find(({ id }) => id === same?.id) ?? same;
  }
  if (found) return { ...found, title: found.name };
  const known = [...new Set(results.map((town) => town.admin1 ?? town.country))].slice(0, 6);
  throw new Error(`"${name}" is not in "${rest.join(", ")}", but in ${known.join(", ")}`);
}

async function ask(service, address, query) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`);
  if (!answer.ok) throw new Error(`${service} answered ${answer.status}`);
  return answer.json();
}

function text(time) {
  return new Date(time).toISOString().replace(/\.\d+Z$/, "Z");
}
