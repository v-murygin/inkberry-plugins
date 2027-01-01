// Avinor also answers for other airports, but only with their flights from and to Norway.
const NORWAY = (
  "AES ALF ANX BDU BGO BJF BNN BOO BVG DLD EVE FAN FBU FDE FRO GLL HAA HAU HFT HVG KKN KRS KSU LKL LKN LYR MEH " +
  "MJF MOL MQN NTB OLA OSL OSY RET RRS RVK RYG SDN SKE SKN SOG SOJ SRP SSJ SVG SVJ TOS TRD TRF VAW VDB VDS VRY"
).split(" ");

// Every source of the manifest runs this. Only the one of the chosen service asks; the others give null.
export async function load({ source, settings, now }) {
  const service = settings.service;
  if ((source === "places" ? "avinor" : source) !== service) return null;
  if (source === "places") return places();

  // A Turkish keyboard has "İ" where others have "I".
  const airport = settings.airport.trim().toUpperCase().replaceAll("İ", "I");
  if (!/^[A-Z]{3,4}$/.test(airport)) throw new Error("Enter the code of an airport with three letters, such as OSL");
  if (service === "avinor" && !NORWAY.includes(airport)) throw new Error(`Avinor knows only the airports of Norway: choose another service for ${airport}`);
  const key = settings.key.trim();
  if (service !== "avinor" && !key) throw new Error("This service needs a key");
  const arrivals = settings.direction === "arrivals";
  const ask = service === "avinor" ? avinor : service === "flightaware" ? flightaware : aerodatabox;
  const flights = await ask(airport, arrivals, key, Date.parse(now));
  return flights
    .filter((flight) => flight.planned && flight.time)
    // A few minutes are no news.
    .map((flight) => (Math.abs(Date.parse(flight.time) - Date.parse(flight.planned)) < 300000 ? { ...flight, time: flight.planned } : flight))
    .sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0))
    .slice(0, 300);
}

// "2026-12-30 08:05Z" of AeroDataBox is no time for every engine.
function time(text) {
  if (!text) return null;
  const at = new Date(text.replace(" ", "T").replace(/(T\d\d:\d\d)(Z|[+-])/, "$1:00$2"));
  return isNaN(at) ? null : at.toISOString().slice(0, 19) + "Z";
}

function check(answer, name) {
  if (answer.status === 401 || answer.status === 403) throw new Error(`${name} refused the key`);
  if (answer.status === 429) throw new Error(`${name} says that the questions of this month are used up`);
  if (!answer.ok) throw new Error(`${name} answered ${answer.status}`);
}

// Avinor: XML in ISO-8859-1, without a key.
async function xml(path) {
  const answer = await fetch(`https://asrv.avinor.no/${path}`);
  check(answer, "Avinor");
  const bytes = await answer.bytes();
  let text = "";
  for (let i = 0; i < bytes.length; i += 4096) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 4096));
  return text;
}

const plain = (text) =>
  text.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code)).replace(/&(amp|quot|apos|lt|gt);/g, (_, name) => ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" })[name]);

async function places() {
  const names = {};
  for (const [, code, name] of (await xml("airportNames/v1.0")).matchAll(/<airportName code="([^"]*)" name="([^"]*)"/g)) names[code] = plain(name);
  return names;
}

async function avinor(airport, arrivals) {
  const text = await xml(`XmlFeed/v1.0?airport=${airport}&direction=${arrivals ? "A" : "D"}&TimeFrom=2&TimeTo=14`);
  return [...text.matchAll(/<flight [\s\S]*?<\/flight>/g)].map(([flight]) => {
    const tag = (name) => flight.match(new RegExp(`<${name}>([^<]*)<`))?.[1].trim() || null;
    const [, code, at] = flight.match(/<status code="(\w)"(?: time="([^"]*)")?/) ?? [];
    const planned = time(tag("schedule_time"));
    return {
      number: tag("flight_id"),
      to: tag("airport"),
      planned,
      time: (code !== "C" && time(at)) || planned,
      door: tag(arrivals ? "belt_number" : "gate"),
      cancelled: code === "C",
      gone: code === "D" || code === "A",
    };
  });
}

// AeroDataBox at RapidAPI: one question for twelve hours, which costs two units.
async function aerodatabox(airport, arrivals, key) {
  const host = "aerodatabox.p.rapidapi.com";
  const answer = await fetch(
    `https://${host}/flights/airports/${airport.length === 3 ? "iata" : "icao"}/${airport}?offsetMinutes=-60&durationMinutes=720` +
      `&direction=${arrivals ? "Arrival" : "Departure"}&withCancelled=true&withCodeshared=false&withCargo=false&withPrivate=false`,
    { headers: { "x-rapidapi-key": key, "x-rapidapi-host": host } },
  );
  if (answer.status === 204) return [];
  if (answer.status === 400 || answer.status === 404) throw new Error("AeroDataBox does not know this airport");
  check(answer, "AeroDataBox");
  const board = await answer.json();
  return ((arrivals ? board.arrivals : board.departures) ?? []).map(({ number, status, movement }) => {
    const planned = time(movement?.scheduledTime?.utc);
    const cancelled = status === "Canceled";
    return {
      number,
      to: movement?.airport?.name || movement?.airport?.iata || "",
      planned: planned ?? time(movement?.revisedTime?.utc),
      time: (!cancelled && time(movement?.revisedTime?.utc)) || planned,
      door: (arrivals ? movement?.baggageBelt : movement?.gate) || null,
      cancelled,
      gone: status === "Departed" || status === "Arrived",
    };
  });
}

// FlightAware AeroAPI: one page of 15 flights, which costs half a cent.
async function flightaware(airport, arrivals, key, now) {
  const list = arrivals ? "scheduled_arrivals" : "scheduled_departures";
  const start = new Date(now - 30 * 60000).toISOString().slice(0, 19) + "Z";
  const answer = await fetch(
    `https://aeroapi.flightaware.com/aeroapi/airports/${airport}/flights/${list}?type=Airline&start=${start}&max_pages=1`,
    { headers: { "x-apikey": key } },
  );
  if (answer.status === 400 || answer.status === 404) throw new Error("FlightAware does not know this airport");
  check(answer, "FlightAware");
  return ((await answer.json())[list] ?? []).map((flight) => {
    const first = (...names) => time(names.map((name) => flight[name]).find(Boolean));
    const other = arrivals ? flight.origin : flight.destination;
    const planned = arrivals ? first("scheduled_in", "scheduled_on") : first("scheduled_out", "scheduled_off");
    // The times at the gate and on the runway are minutes apart: compare like with like.
    const atGate = flight[arrivals ? "scheduled_in" : "scheduled_out"];
    const expected = arrivals
      ? atGate ? first("actual_in", "estimated_in") : first("actual_on", "estimated_on")
      : atGate ? first("actual_out", "estimated_out") : first("actual_off", "estimated_off");
    return {
      number: flight.ident_iata || flight.ident,
      to: other?.city || other?.name || other?.code_iata || other?.code || "",
      planned: planned ?? expected,
      time: (!flight.cancelled && expected) || planned,
      door: (arrivals ? flight.baggage_claim : flight.gate_origin) || null,
      cancelled: Boolean(flight.cancelled),
      gone: Boolean(arrivals ? flight.actual_on || flight.actual_in : flight.actual_off),
    };
  });
}
