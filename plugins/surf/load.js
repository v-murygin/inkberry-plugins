// Finds the town by its name, and then asks for the waves before it and for the wind, for each hour of
// today and the next two days.
const TOWNS = "https://geocoding-api.open-meteo.com/v1/search";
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
  if (!hours.length) throw new Error(`there is no sea at ${[town.title, town.country].filter(Boolean).join(", ")}`);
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
  const [name, ...rest] = typed.split(",").map((part) => part.trim()).filter(Boolean);
  if (!name) throw new Error("type the name of a beach town");
  const search = async (language) => (await ask(TOWNS, { name, count: 20, language })).results ?? [];
  const results = await search(language);
  if (!results.length) throw new Error(`no town is called "${name}"`);
  if (!rest.length) return { ...results[0], title: results[0].name };
  // "Newport, Oregon", "Newquay, GB"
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

async function ask(address, query) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`);
  if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
  return answer.json();
}

function text(time) {
  return new Date(time).toISOString().replace(/\.\d+Z$/, "Z");
}
