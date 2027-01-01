// Finds each city by its name, and then asks once for the clocks and the weather of all of them.
const TOWNS = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER = "https://api.open-meteo.com/v1/forecast";
const MOST = 6;

export async function load({ settings, panel }) {
  const wanted = [...new Set(settings.cities.split(/[,;]/).map((name) => name.trim()).filter(Boolean))].slice(0, MOST);
  if (!wanted.length) throw new Error("name a city in the settings, such as Tokyo");
  const language = panel.language.split("-")[0];
  const towns = await Promise.all(wanted.map((name) => find(name, language)));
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
async function find(typed, language) {
  const [, name, where] = /^([^(]+?)\s*(?:\(([^)]*)\)?)?$/.exec(typed) ?? [];
  if (!name) return null;
  const search = async (language) => (await ask(TOWNS, { name, count: where ? 20 : 1, language })).results ?? [];
  const results = await search(language);
  if (!where) return results[0];
  const fits = (town) => [town.country_code, town.country, town.admin1, town.admin2].some((its) => its?.toLowerCase() === where.trim().toLowerCase());
  const found = results.find(fits);
  if (found || language === "en") return found;
  // The answer names the region in the language of the panel, and people often type it in English.
  const same = (await search("en")).find(fits);
  return results.find(({ id }) => id === same?.id) ?? same;
}

async function ask(address, query) {
  const answer = await fetch(`${address}?${new URLSearchParams(query)}`);
  if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
  return answer.json();
}
