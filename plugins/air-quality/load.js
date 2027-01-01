// Finds the town by its name, and then asks for its air, sun and pollen of today and tomorrow.
const TOWNS = "https://geocoding-api.open-meteo.com/v1/search";
const AIR = "https://air-quality-api.open-meteo.com/v1/air-quality";

// Each word holds up to its number. The European index has the limits of Open-Meteo's documentation,
// the American one those of the EPA, and UV those of the WHO.
const EUROPEAN = [[20, "good"], [40, "fair"], [60, "moderate"], [80, "poor"], [100, "very_poor"], [Infinity, "extremely_poor"]];
const AMERICAN = [[50, "good"], [100, "moderate"], [150, "sensitive"], [200, "unhealthy"], [300, "very_unhealthy"], [Infinity, "hazardous"]];
const UV = [[2, "low"], [5, "moderate"], [7, "high"], [10, "very_high"], [Infinity, "extreme"]];
// From how many grains in a cubic metre the European Environment Agency calls it moderate and high.
const POLLEN = { alder: [10, 100], birch: [10, 100], grass: [3, 50], mugwort: [10, 100], olive: [10, 100], ragweed: [3, 50] };

export async function load({ settings, panel }) {
  const town = await find(settings.town, panel.language.split("-")[0]);
  const is_european = /^(Europe\/|Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)$)/.test(town.timezone);
  const index = is_european ? "european_aqi" : "us_aqi";
  const kinds = Object.keys(POLLEN);
  const { hourly, utc_offset_seconds: offset } = await ask(AIR, {
    latitude: town.latitude,
    longitude: town.longitude,
    hourly: [index, "uv_index", ...kinds.map((kind) => `${kind}_pollen`)].join(","),
    timezone: town.timezone,
    timeformat: "unixtime",
    forecast_days: 2,
  });

  const hours = hourly.time.map((time, at) => ({ time, at, day: Math.floor((time + offset) / 86400) }));
  const scale = is_european ? EUROPEAN : AMERICAN;
  const air = (number) => number === null ? null : { number: Math.round(number), step: step(scale, number), word: word(scale, number) };
  const days = [...new Set(hours.map(({ day }) => day))].map((day) => {
    const own = hours.filter((hour) => hour.day === day);
    const most = (name) => {
      const numbers = own.map(({ at }) => hourly[name]?.[at]).filter((number) => typeof number === "number");
      return numbers.length ? Math.max(...numbers) : null;
    };
    const uv = most("uv_index");
    const known = kinds.map((kind) => ({ kind, number: most(`${kind}_pollen`) })).filter(({ number }) => number !== null);
    return {
      from: text(own[0].time),
      to: text(own.at(-1).time + 3600),
      air: air(most(index)),
      uv: uv === null ? null : { number: Math.round(uv), word: word(UV, uv) },
      // Nothing is known outside Europe. That is another thing than no pollen.
      pollen: known.length ? known.filter(({ number }) => number >= 1).map(pollen).sort(worse) : null,
    };
  });
  return {
    town: town.title,
    steps: scale.length,
    hours: hours.map(({ time, at }) => ({ time: text(time), air: air(hourly[index][at]) })).filter((hour) => hour.air),
    days,
  };
}

async function find(typed, language) {
  const [name, ...rest] = typed.split(",").map((part) => part.trim()).filter(Boolean);
  if (!name) throw new Error("type the name of a town");
  const search = async (language) => (await ask(TOWNS, { name, count: 20, language })).results ?? [];
  const results = await search(language);
  if (!results.length) throw new Error(`no town is called "${name}"`);
  if (!rest.length) return { ...results[0], title: results[0].name };
  // "Portland, Oregon", "Berlin, US"
  const fits = (town) => rest.every((part) => [town.country_code, town.country, town.admin1, town.admin2].some((its) => its?.toLowerCase() === part.toLowerCase()));
  let found = results.find(fits);
  // The answer names the region in the language of the panel, and people often type it in English.
  if (!found && language !== "en") {
    const same = (await search("en")).find(fits);
    found = results.find(({ id }) => id === same?.id) ?? same;
  }
  if (found) return { ...found, title: `${found.name}, ${rest.join(", ")}` };
  const known = [...new Set(results.map((town) => town.admin1 ?? town.country))].slice(0, 6);
  throw new Error(`"${name}" is not in "${rest.join(", ")}", but in ${known.join(", ")}`);
}

async function ask(address, query) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`);
  if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
  return answer.json();
}

function step(scale, number) {
  return scale.findIndex(([most]) => Math.round(number) <= most) + 1;
}

function word(scale, number) {
  return scale[step(scale, number) - 1][1];
}

function pollen({ kind, number }) {
  const [moderate, high] = POLLEN[kind];
  return { kind, number: Math.round(number), word: number >= high ? "high" : number >= moderate ? "moderate" : "low" };
}

function worse(one, other) {
  const order = ["high", "moderate", "low"];
  return order.indexOf(one.word) - order.indexOf(other.word) || other.number - one.number;
}

function text(seconds) {
  return new Date(seconds * 1000).toISOString().replace(".000Z", "Z");
}
