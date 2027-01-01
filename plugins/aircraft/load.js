// Finds the town by its name, asks what flies within 40 km of it, and then for the route of the nearest.
const AIRCRAFT = "https://api.adsb.lol/v2/point";
const ROUTES = "https://vrs-standing-data.adsb.lol/routes";
const RANGE = 40; // km, which are 25 miles
const KM = 1.852; // in a nautical mile
const METRES = 0.3048; // in a foot
const MOST = 20;
const HOUR = 3600000;

// What the codes of the ICAO mean, for the types that people see most.
const TYPES = {
  A19N: "Airbus A319neo", A20N: "Airbus A320neo", A21N: "Airbus A321neo", A318: "Airbus A318", A319: "Airbus A319", A320: "Airbus A320", A321: "Airbus A321",
  A306: "Airbus A300", A310: "Airbus A310", A332: "Airbus A330-200", A333: "Airbus A330-300", A338: "Airbus A330-800neo", A339: "Airbus A330-900neo", A343: "Airbus A340-300", A346: "Airbus A340-600",
  A359: "Airbus A350-900", A35K: "Airbus A350-1000", A388: "Airbus A380", A400: "Airbus A400M", A3ST: "Airbus Beluga", A337: "Airbus BelugaXL",
  B37M: "Boeing 737 MAX 7", B38M: "Boeing 737 MAX 8", B39M: "Boeing 737 MAX 9", B3XM: "Boeing 737 MAX 10", B733: "Boeing 737-300", B734: "Boeing 737-400", B735: "Boeing 737-500", B736: "Boeing 737-600", B737: "Boeing 737-700", B738: "Boeing 737-800", B739: "Boeing 737-900",
  B744: "Boeing 747-400", B748: "Boeing 747-8", B752: "Boeing 757-200", B753: "Boeing 757-300", B762: "Boeing 767-200", B763: "Boeing 767-300", B764: "Boeing 767-400",
  B772: "Boeing 777-200", B77L: "Boeing 777-200LR", B773: "Boeing 777-300", B77W: "Boeing 777-300ER", B778: "Boeing 777-8", B779: "Boeing 777-9", B788: "Boeing 787-8", B789: "Boeing 787-9", B78X: "Boeing 787-10", B712: "Boeing 717", C17: "Boeing C-17", MD11: "McDonnell Douglas MD-11", MD82: "McDonnell Douglas MD-82", MD83: "McDonnell Douglas MD-83",
  BCS1: "Airbus A220-100", BCS3: "Airbus A220-300", E170: "Embraer 170", E75L: "Embraer 175", E75S: "Embraer 175", E190: "Embraer 190", E195: "Embraer 195", E290: "Embraer 190-E2", E295: "Embraer 195-E2", E135: "Embraer 135", E145: "Embraer 145",
  E50P: "Embraer Phenom 100", E55P: "Embraer Phenom 300", E545: "Embraer Praetor 500", E550: "Embraer Praetor 600", CRJ2: "Bombardier CRJ200", CRJ7: "Bombardier CRJ700", CRJ9: "Bombardier CRJ900", CRJX: "Bombardier CRJ1000",
  AT43: "ATR 42", AT45: "ATR 42", AT46: "ATR 42", AT72: "ATR 72", AT75: "ATR 72", AT76: "ATR 72", DH8A: "De Havilland Dash 8-100", DH8C: "De Havilland Dash 8-300", DH8D: "De Havilland Dash 8-400", SF34: "Saab 340", F70: "Fokker 70", F100: "Fokker 100", RJ85: "Avro RJ85", RJ1H: "Avro RJ100", SU95: "Superjet 100",
  GLF4: "Gulfstream IV", GLF5: "Gulfstream V", GLF6: "Gulfstream G650", GA5C: "Gulfstream G500", GA6C: "Gulfstream G600", GL5T: "Bombardier Global 5000", GLEX: "Bombardier Global Express", GL7T: "Bombardier Global 7500", CL30: "Bombardier Challenger 300", CL35: "Bombardier Challenger 350", CL60: "Bombardier Challenger 600", LJ45: "Learjet 45",
  C25A: "Cessna CitationJet CJ2", C25B: "Cessna CitationJet CJ3", C25C: "Cessna CitationJet CJ4", C510: "Cessna Citation Mustang", C56X: "Cessna Citation Excel", C680: "Cessna Citation Sovereign", C68A: "Cessna Citation Latitude", C700: "Cessna Citation Longitude", C750: "Cessna Citation X", F2TH: "Dassault Falcon 2000", F900: "Dassault Falcon 900", FA7X: "Dassault Falcon 7X", FA8X: "Dassault Falcon 8X",
  C152: "Cessna 152", C172: "Cessna 172", C182: "Cessna 182", C208: "Cessna Caravan", P28A: "Piper PA-28", PA34: "Piper Seneca", PC12: "Pilatus PC-12", PC24: "Pilatus PC-24", SR20: "Cirrus SR20", SR22: "Cirrus SR22", S22T: "Cirrus SR22T", DA40: "Diamond DA40", DA42: "Diamond DA42", BE20: "Beechcraft King Air 200", B350: "Beechcraft King Air 350", BE36: "Beechcraft Bonanza",
  C130: "Lockheed C-130 Hercules", C30J: "Lockheed C-130J Hercules", K35R: "Boeing KC-135", P8: "Boeing P-8 Poseidon", EUFI: "Eurofighter Typhoon",
  A109: "Leonardo AW109", A139: "Leonardo AW139", A169: "Leonardo AW169", AS50: "Airbus H125", EC30: "Airbus H130", EC35: "Airbus H135", EC45: "Airbus H145", B06: "Bell 206", B407: "Bell 407", B429: "Bell 429", R22: "Robinson R22", R44: "Robinson R44", R66: "Robinson R66", S76: "Sikorsky S-76", H60: "Sikorsky Black Hawk",
};

export async function load({ settings, panel, now }) {
  const town = await find(settings.town, panel.language.split("-")[0]);
  const answer = await fetch(`${AIRCRAFT}/${town.latitude}/${town.longitude}/${Math.ceil(RANGE / KM)}`);
  if (answer.status === 429) throw new Error("adsb.lol has had too many questions from this address; it answers again later");
  if (!answer.ok) throw new Error(`adsb.lol answered ${answer.status}`);
  const { ac } = await answer.json();

  const flying = (ac ?? [])
    .filter((its) => typeof its.alt_baro === "number" && typeof its.lat === "number" && its.dst * KM <= RANGE && !(its.seen_pos > 60))
    .sort((one, other) => one.dst - other.dst);
  const time = new Date(now);
  const [nearest] = flying;
  return {
    town: town.title,
    time: text(time),
    // Who looks at it an hour later sees another sky.
    until: text(time.valueOf() + HOUR),
    count: flying.length,
    nearest: nearest ? await describe(nearest) : null,
    others: flying.slice(1, MOST + 1).map(place),
  };
}

// Where it is on the page: how far, in which direction from the town, and where it flies.
function place(its) {
  return { km: Math.round(its.dst * KM * 10) / 10, from: Math.round(its.dir), track: Math.round(its.track ?? its.true_heading ?? 0) };
}

async function describe(its) {
  const callsign = its.flight?.trim() || null;
  const [, maker, model] = TYPES[its.t]?.match(/^(McDonnell Douglas|De Havilland|\S+) (.+)$/) ?? [null, null, its.t ?? null];
  return {
    ...place(its),
    maker,
    model,
    name: callsign ?? its.r ?? null,
    metres: Math.max(0, Math.round(its.alt_baro * METRES)),
    kmh: typeof its.gs === "number" ? Math.round(its.gs * KM) : null,
    route: callsign ? await route(callsign, its) : null,
  };
}

// None if nobody knows the route, or if the aircraft is not where that route leads.
async function route(callsign, its) {
  if (!/^[A-Z]{3}\d[A-Z\d]*$/.test(callsign)) return null;
  const answer = await fetch(`${ROUTES}/${callsign.slice(0, 2)}/${callsign}.json`).catch(() => null);
  if (!answer?.ok) return null;
  const { _airports: airports = [] } = await answer.json();

  // A flight can go on to a third airport or back again: take the part that fits the aircraft best.
  const legs = airports.slice(1).map((to, n) => ({ from: airports[n], to, doubt: doubt(airports[n], to, its) }));
  const [best] = legs.filter((leg) => leg.doubt < 1).sort((one, other) => one.doubt - other.doubt);
  return best ? { from: city(best.from), to: city(best.to) } : null;
}

function city(airport) {
  // "Na Thon (Ko Samui Island)"
  return (airport.location || airport.name).replace(/\s*\(.*\)$/, "");
}

// 0 is exactly on the way from one airport to the other, 1 is too far from it or the wrong way.
function doubt(from, to, its) {
  const length = distance(from, to);
  const gone = distance(from, its);
  const left = distance(its, to);
  const detour = Math.max(0, gone + left - length) / (length * 0.2 + 100);
  const rate = its.baro_rate ?? its.geom_rate ?? 0;
  // Near an airport the way goes in circles, but who climbs has started and who sinks will land.
  if (Math.min(gone, left) < 80) return detour + ((gone < left ? rate < -300 : rate > 300) ? 1 : 0);
  const turn = Math.abs(((bearing(its, to) - (its.track ?? bearing(its, to)) + 540) % 360) - 180);
  return detour + (turn > 90 ? 1 : 0);
}

function radians(degrees) {
  return (degrees * Math.PI) / 180;
}

function distance(one, other) {
  const [a, b] = [radians(one.lat), radians(other.lat)];
  const half = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin(radians(other.lon - one.lon) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(half));
}

function bearing(one, other) {
  const [a, b, turn] = [radians(one.lat), radians(other.lat), radians(other.lon - one.lon)];
  return (Math.atan2(Math.sin(turn) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(turn)) * 180) / Math.PI;
}

async function find(typed, language) {
  // "Portland, US (45.52, -122.68)", as the phone proposes the town of the panel. Many towns share a name, and some
  // have another one in each language, so the numbers decide and nobody is asked for the name.
  const [, title, country_code, latitude, longitude] = /^(.+?)(?:, ([A-Z]{2}))? \((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)$/.exec(typed.trim()) ?? [];
  if (title) return { title, country_code, latitude: Number(latitude), longitude: Number(longitude) };
  // "52.52, 13.41"
  const point = typed.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  if (point) return { latitude: Number(point[1]), longitude: Number(point[2]), title: null };
  const [name, ...rest] = typed.split(",").map((part) => part.trim()).filter(Boolean);
  if (!name) throw new Error("type the name of a town");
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

function text(time) {
  return new Date(time).toISOString().replace(/\.\d+Z$/, "Z");
}
