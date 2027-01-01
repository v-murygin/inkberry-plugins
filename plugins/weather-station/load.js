// Asks one weather station for its last values, and gives them all in °C, km/h, mm and hPa.
const HOUR = 3600 * 1000;

export async function load({ settings }) {
  const ask = { ecowitt, tempest, underground }[settings.service];
  const values = await ask({ ...settings, station: settings.station.trim() });
  if (values.temperature === null) throw new Error("the station gives no temperature from outside");
  const time = values.time ?? Date.now();
  return {
    ...values,
    time: new Date(time).toISOString().replace(/\.\d+Z/, "Z"),
    // After that the page says that the station is silent.
    holds: new Date(time + 2 * HOUR).toISOString().replace(/\.\d+Z/, "Z"),
  };
}

// A gateway or a console of Ecowitt at home.
async function ecowitt({ address }) {
  if (!address) throw new Error("enter the address of your Ecowitt gateway");
  const answer = await fetch(new URL("/get_livedata_info", address));
  if (!answer.ok) throw new Error(`the Ecowitt gateway answered ${answer.status}`);
  const all = await answer.json().catch(() => null);
  if (!all?.common_list) throw new Error("there is no Ecowitt gateway with values at this address");

  const value = (list, id) => list?.find((its) => its.id === id);
  const common = (id) => measure(value(all.common_list, id));
  // A tipping spoon or a sensor that hears the drops. Who has both sees the one that caught more.
  const day = (list) => measure(value(list, "0x10"));
  const rain = (day(all.piezoRain) ?? -1) > (day(all.rain) ?? -1) ? all.piezoRain : all.rain;
  const inside = all.wh25?.[0];
  const pressure = inside && (measure({ val: inside.rel }) ?? measure({ val: inside.abs }));
  return {
    name: null,
    time: null,
    temperature: common("0x02"),
    feels: common("3"),
    humidity: common("0x07"),
    wind: common("0x0B"),
    gust: common("0x0C"),
    from: common("0x0A"),
    rain: day(rain),
    rate: measure(value(rain, "0x0E")),
    pressure: pressure ?? null,
    trend: null,
  };
}

// "2.3 m/s", "62%", or "26.8" with its unit beside it. A sensor that is silent gives "--".
const UNITS = {
  f: (x) => (x - 32) / 1.8, "m/s": (x) => x * 3.6, mph: (x) => x * 1.609344, knots: (x) => x * 1.852,
  "ft/s": (x) => x * 1.09728, in: (x) => x * 25.4, "in/hr": (x) => x * 25.4, inhg: (x) => x * 33.8639, mmhg: (x) => x * 1.333224,
};
function measure(its) {
  const [, number, unit] = /^\s*(-?\d+(?:\.\d+)?)\s*(\S*)/.exec(its?.val ?? "") ?? [];
  if (number === undefined) return null;
  const change = UNITS[(unit || its.unit || "").toLowerCase()];
  return change ? change(Number(number)) : Number(number);
}

async function tempest({ station, key }) {
  if (!/^\d+$/.test(station)) throw new Error("enter the number of your Tempest station");
  if (!key) throw new Error("enter a token of your Tempest account");
  const answer = await fetch(`https://swd.weatherflow.com/swd/rest/observations/station/${station}?${new URLSearchParams({ token: key })}`);
  if (answer.status === 401 || answer.status === 403) throw new Error("Tempest refused the token, or the station is not yours");
  if (answer.status === 404) throw new Error(`Tempest knows no station ${station}`);
  if (!answer.ok) throw new Error(`Tempest answered ${answer.status}`);
  const { station_name: name, obs } = await answer.json();
  if (!obs?.length) throw new Error("Tempest has no values of this station");
  const [now] = obs;
  return {
    name: name ?? null,
    time: now.timestamp * 1000,
    temperature: now.air_temperature ?? null,
    feels: now.feels_like ?? null,
    humidity: now.relative_humidity ?? null,
    wind: kmh(now.wind_avg),
    gust: kmh(now.wind_gust),
    from: now.wind_direction ?? null,
    rain: now.precip_accum_local_day ?? null,
    // The rain of the last minute.
    rate: now.precip === undefined || now.precip === null ? null : now.precip * 60,
    pressure: now.sea_level_pressure ?? null,
    trend: ["rising", "falling", "steady"].includes(now.pressure_trend) ? now.pressure_trend : null,
  };
}

async function underground({ station, key }) {
  if (!station) throw new Error("enter the ID of your station, such as KMAHANOV10");
  if (!key) throw new Error("enter your API key of Weather Underground");
  const query = { stationId: station.toUpperCase(), format: "json", units: "m", numericPrecision: "decimal", apiKey: key };
  const answer = await fetch(`https://api.weather.com/v2/pws/observations/current?${new URLSearchParams(query)}`);
  if (answer.status === 401 || answer.status === 403) throw new Error("Weather Underground refused the API key");
  if (answer.status === 204) throw new Error(`the station ${query.stationId} has sent nothing for an hour`);
  if (answer.status === 404) throw new Error(`Weather Underground knows no station ${query.stationId}`);
  if (!answer.ok) throw new Error(`Weather Underground answered ${answer.status}`);
  const [now] = (await answer.json()).observations ?? [];
  if (!now) throw new Error(`the station ${query.stationId} has sent nothing for an hour`);
  const { metric } = now;
  // Only one of the two differs from the temperature.
  const feels = [metric.windChill, metric.heatIndex].find((its) => typeof its === "number" && its !== metric.temp) ?? metric.temp;
  return {
    name: now.neighborhood || null,
    time: new Date(now.obsTimeUtc).valueOf(),
    temperature: metric.temp ?? null,
    feels: feels ?? null,
    humidity: now.humidity ?? null,
    wind: metric.windSpeed ?? null,
    gust: metric.windGust ?? null,
    from: now.winddir ?? null,
    rain: metric.precipTotal ?? null,
    rate: metric.precipRate ?? null,
    pressure: metric.pressure ?? null,
    trend: null,
  };
}

function kmh(speed) {
  return typeof speed === "number" ? speed * 3.6 : null;
}
