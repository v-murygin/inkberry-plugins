// Asks the service of the chosen country for the gauge that the user named, for its levels of the
// last seven days, and for the one level there that says whether the water is high.
const GERMANY = "https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations";
const ENGLAND = "https://environment.data.gov.uk/flood-monitoring/id";
const FLOODS = "https://api.water.noaa.gov/nwps/v1/gauges";
const AMERICA = "https://api.waterdata.usgs.gov/ogcapi/v1/collections";
const HOUR = 3600000;
const DAYS = 7;

export async function load({ settings, now }) {
  const typed = settings.gauge.trim();
  if (!typed) throw new Error("type the name or the number of a gauge");
  const end = new Date(now).valueOf();
  const start = end - DAYS * 24 * HOUR;
  const { readings, ...gauge } = await { de: german, england: english, us: american }[settings.country](typed, new Date(start));

  const known = readings
    .map(({ time, level }) => ({ time: Date.parse(time), level: Number(level) }))
    .filter(({ time, level }) => time >= start && Number.isFinite(level))
    .sort((one, other) => one.time - other.time);
  if (!known.length) throw new Error(`the gauge ${gauge.name} has sent no level for ${DAYS} days`);
  const last = known.at(-1);
  const before = (hours) => known.findLast(({ time }) => time <= last.time - hours * HOUR);
  const change = (hours) => (before(hours) ? round(last.level - before(hours).level) : null);

  // One level for each hour is enough for a line. `x` goes from 0, a week ago, to 1000, now.
  const x = (time) => Math.round(((time - start) / (end - start)) * 10000) / 10;
  const hours = new Map(known.map((reading) => [Math.floor(reading.time / HOUR), reading]));
  const midnights = Array.from({ length: DAYS + 1 }, (_, back) => {
    const date = new Date(now);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() - back).valueOf();
  });
  return {
    ...gauge,
    time: text(last.time),
    level: round(last.level),
    change: change(24),
    lately: change(3),
    line: [...hours.values()].map(({ time, level }) => ({ x: x(time), level: round(level) })),
    days: midnights.filter((time) => time > start).reverse().map((time) => ({ x: x(time), date: text(time) })),
  };
}

async function german(typed, start) {
  const found = (await ask("PEGELONLINE", `${GERMANY}.json?fuzzyId=${encodeURIComponent(first(typed))}`)) ?? [];
  const { id } = pick(found.map((its) => ({ id: its.uuid, code: its.number, name: proper(its.longname), river: proper(its.water.longname) })), typed);
  const station = `${GERMANY}/${id}`;
  const [its, readings] = await Promise.all([
    ask("PEGELONLINE", `${station}.json?includeTimeseries=true&includeCharacteristicValues=true`),
    ask("PEGELONLINE", `${station}/W/measurements.json?start=${text(start)}`),
  ]);
  const series = its.timeseries.find(({ shortname }) => shortname === "W");
  if (!series || !readings) throw new Error(`the gauge ${proper(its.longname)} measures no level`);
  const high = series.characteristicValues?.find(({ shortname, unit }) => shortname === "MHW" && unit === series.unit);
  return {
    name: proper(its.longname),
    river: proper(its.water.longname),
    unit: series.unit.startsWith("m") ? "m" : "cm",
    mark: high ? { kind: "mean_high", level: high.value } : null,
    readings: readings.map(({ timestamp, value }) => ({ time: timestamp, level: value })),
  };
}

async function english(typed, start) {
  const search = (by) => ask("the Environment Agency", `${ENGLAND}/stations?parameter=level&_limit=50&${by}=${encodeURIComponent(first(typed))}`);
  // Many people know the town and not what the gauge is called.
  const queries = ["search", "town", "stationReference"];
  const answers = await Promise.all(queries.map(search));
  const items = answers.find((answer) => answer?.items.length)?.items ?? [];
  const found = items
    .filter(({ riverName, status }) => riverName && (!status || [status].flat().some((its) => its.endsWith("Active"))))
    .map((its) => ({ id: its.stationReference, code: its.stationReference, name: [its.label].flat()[0], river: its.riverName }));
  const { id, name, river } = pick(found, typed);

  const { items: station } = (await ask("the Environment Agency", `${ENGLAND}/stations/${id}`)) ?? {};
  // Old measures stay in the list: the one with the newest level is right.
  const [measure] = [station?.measures ?? []].flat()
    .filter((its) => its.parameter === "level" && its.qualifier.startsWith("Stage") && its.latestReading?.dateTime)
    .sort((one, other) => other.latestReading.dateTime.localeCompare(one.latestReading.dateTime));
  if (!measure) throw new Error(`the gauge ${name} sends no level now`);
  const answer = await ask("the Environment Agency", `${ENGLAND}/measures/${measure.notation}/readings?_sorted&_limit=1000&since=${text(start)}`);
  const high = station.stageScale?.typicalRangeHigh;
  return {
    name,
    river,
    unit: "m",
    mark: typeof high === "number" ? { kind: "usual", level: high } : null,
    readings: (answer?.items ?? []).map(({ dateTime, value }) => ({ time: dateTime, level: value })),
  };
}

async function american(typed) {
  if (!/^[a-z0-9]{5,15}$/i.test(typed)) throw new Error("type the number of a USGS gauge, such as 01646500, or its NWS name, such as BRKM2");
  // The Weather Service knows both, and where a flood begins. Not every gauge is in its list.
  const forecast = await ask("the National Weather Service", `${FLOODS}/${typed.toUpperCase()}`);
  const site = forecast?.usgsId || typed;
  if (!/^\d+$/.test(site)) throw new Error(`no gauge of the USGS is called "${typed}"`);
  const query = new URLSearchParams({
    f: "json",
    monitoring_location_id: `USGS-${site}`,
    parameter_code: "00065",
    time: `P${DAYS}D`,
    properties: "time,value",
    skipGeometry: "true",
    limit: "5000",
  });
  const [answer, place] = await Promise.all([
    ask("the USGS", `${AMERICA}/continuous/items?${query}`),
    forecast ? null : ask("the USGS", `${AMERICA}/monitoring-locations/items/USGS-${site}?f=json`),
  ]);
  const whole = forecast?.name ?? (place && proper(place.properties.monitoring_location_name));
  if (!whole) throw new Error(`the USGS has no gauge ${site}`);
  // "Potomac River near Washington DC (Little Falls)"
  const [, river, name] = whole.match(/^(.+?),? ((?:near|nr|at|above|ab|below|bl) .+)$/i) ?? [null, null, whole];
  const flood = forecast?.flood?.categories?.minor?.stage;
  return {
    name,
    river,
    unit: "ft",
    mark: flood > 0 ? { kind: "flood", level: flood } : null,
    readings: (answer?.features ?? []).map(({ properties }) => ({ time: properties.time, level: properties.value })),
  };
}

// "Frankfurt Osthafen" of "Frankfurt Osthafen, Main"
const first = (typed) => typed.split(",")[0].trim();

// The gauge with exactly this name or number, or the only one that fits. "Frankfurt Osthafen, Main"
// names the river too.
function pick(found, typed) {
  const same = (one, other) => one.toLowerCase() === other.toLowerCase();
  const [name, river] = typed.split(",").map((part) => part.trim());
  const exact = found.filter((its) => same(its.code, name) || same(its.name, typed) || (same(its.name, name) && (!river || same(its.river, river))));
  const [one] = exact.length ? exact : found;
  if (!one) throw new Error(`no gauge is called "${typed}"`);
  const list = exact.length ? exact : found;
  if (list.length > 1) {
    const names = list.slice(0, 6).map((its) => `${its.name}, ${its.river} (${its.code})`);
    throw new Error(`"${typed}" can be ${names.join("; ")}: type one of these numbers`);
  }
  return one;
}

// None if there is no such thing.
async function ask(service, address) {
  const answer = await fetch(address);
  if (answer.status === 404) return null;
  if (answer.status === 429) throw new Error(`${service} has had too many questions from this address; it answers again later`);
  if (!answer.ok) throw new Error(`${service} answered ${answer.status}`);
  return answer.json();
}

// From "FRANKFURT1 (ODER)" to "Frankfurt1 (Oder)".
function proper(name) {
  return name.toLowerCase().replace(/(^|[\s(/-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());
}

function round(level) {
  return Math.round(level * 1000) / 1000;
}

function text(time) {
  return new Date(time).toISOString().replace(/\.\d+Z$/, "Z");
}
