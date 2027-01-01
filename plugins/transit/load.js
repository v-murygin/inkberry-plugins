// Finds the stop by its name with Transitous, and asks there what departs. Where Transitous has only the
// timetable, a service of the country or the town is asked for the real times too: see SERVICES.
const API = "https://api.transitous.org/api/v1";
const ENTUR = "https://api.entur.io";
// Transitous wants each program to say its name, its version and where its makers can be reached.
const headers = { "user-agent": "inkberry-transit/1.1.0 (https://github.com/v-murygin/inkberry-plugins)" };
// Entur wants the same, in a header of its own.
const client = { "et-client-name": "inkberry-transit" };

// Metro, trains and buses of one place are often stops of their own, and `parent` has them all.
const QUERY = `query ($id: String!, $n: Int!) {
  stopPlace(id: $id) { ...board parent { ...board } }
}
fragment board on StopPlace {
  estimatedCalls(numberOfDepartures: $n, includeCancelledTrips: true) {
    expectedDepartureTime
    cancellation
    destinationDisplay { frontText }
    quay { publicCode }
    serviceJourney { line { publicCode } }
  }
}`;

// Who knows the real times of which departures in the timetable, and `tidy`, what the timetable adds to
// the names of its directions there. `ask` gets those departures and the stop, and returns departures of
// the same form, each with the `place` that gave it. `place` says from which one the real times of a
// departure in the timetable would come, and `way` its direction, if the timetable has no number for it.
// What no place has given stays as it is in the timetable. `wants` is the setting that has to be on.
const SERVICES = [
  {
    knows: ({ at }) => /london_(490|940.ZZ)/.test(at),
    tidy: /( Underground| DLR| Tram| Bus)? (Station|Stop)$/,
    ask: inLondon,
    place: ({ at }) => stopInLondon(at),
  },
  {
    knows: ({ by }) => by === "Storstockholms Lokaltrafik",
    // Trafiklab gives its licence only to those who have an account, and its service asks for no key.
    wants: "trafiklab",
    tidy: / T-bana$/,
    ask: inStockholm,
    place: () => "SL",
    way: ({ to }) => to,
  },
  {
    knows: ({ by }) => by.startsWith("Wiener Linien"),
    tidy: /^Wien /,
    ask: inVienna,
    place: ({ at }) => stopInVienna(at),
  },
  {
    knows: ({ at }) => /Hong-Kong-Transit_(MTR-PLATFORM|KMB)-/.test(at),
    ask: inHongKong,
    place: ({ at }) => stopInHongKong(at),
  },
  {
    knows: ({ at }) => at.startsWith("us-co-RTD_"),
    ask: inDenver,
    place: ({ at, trip }) => `${at} ${trip}`,
  },
];

const TOWN = /^(place|city|town|village|hamlet|municipality|borough|suburb|quarter|island|state|country)/;
// Words that one timetable writes and another one leaves out or shortens.
const KINDS = new Set(("station stop underground metro subway tube rail railway train bus main at and the "
  + "street st square sq avenue ave road rd bahnhof hauptbahnhof bhf hbf bf gare estacion estacao estacio "
  + "stazione stasjon stacja dworzec dw").split(" "));

export async function load({ settings, panel, now }) {
  // Without English, names in Japan and elsewhere come in signs that no panel can draw.
  const language = `${panel.language.split("-")[0]},en`;
  const text = settings.stop.trim();
  if (!text) throw new Error("type the name of a stop");
  const stop = await find(text, language);
  const [name, place] = parts(text);
  if (!stop) return { lacks: place ? "no_stop_in" : "no_stop", stop: name, town: place };

  const wanted = settings.only.toLowerCase().split(",").map((part) => part.trim()).filter(Boolean);
  // A line that runs seldom can stand far behind the others of a large station.
  const n = wanted.length ? 250 : 100;
  const town = townOf(stop);
  const end = new Date(now).valueOf() + 24 * 3600 * 1000;
  const leaving = await departures(stop, n, language, settings);
  // What ends here is in the answer too at some stations.
  const all = withoutTwins(leaving.filter(({ to }) => to !== stop.name))
    .map((its) => ({ ...its, to: short(its.to, town) }))
    .filter(({ time }) => new Date(time).valueOf() < end);
  if (!all.length) return { lacks: "no_departures", stop: short(stop.name, town), town };

  const lines = new Map();
  for (const its of all.filter(chosen(wanted, all))) {
    const key = `${its.line} ${plain(its.to)}`; // one source writes "Farsta strand", another "Farsta Strand"
    if (!lines.has(key)) lines.set(key, { line: its.line, to: its.to, times: [] });
    const { times } = lines.get(key);
    // Real times have seconds, which the page does not show.
    if (times.length < 8 && !times.some(({ time }) => time.slice(0, 16) === its.time.slice(0, 16))) {
      times.push({ time: its.time, cancelled: its.cancelled, platform: its.platform });
    }
  }
  if (!lines.size) {
    const names = [...new Set(all.map(({ line }) => line))].filter(Boolean).slice(0, 12);
    throw new Error(`no line or direction here fits "${settings.only}"; the next lines: ${names.join(", ")}`);
  }
  return { stop: short(stop.name, town), town, lines: [...lines.values()].slice(0, 12) };
}

// Transitous always has an answer, if need be a stop in another country. So its name has to fit, and if a
// town was typed, the stop has to be there.
async function find(text, language) {
  const search = (query) => ask("geocode", { language, numResults: 10, ...query });
  const [name, place] = parts(text);
  if (!place) {
    const stops = await search({ text, type: "STOP" });
    return stops.find((its) => fits(text, [its.name, ...its.areas.map((area) => area.name)].join(" ")));
  }
  const town = (await search({ text: place, type: "PLACE" })).find(({ category }) => TOWN.test(category));
  if (town) {
    const wide = Math.cos(town.lat * Math.PI / 180);
    const min = `${town.lat - 0.3},${town.lon - 0.3 / wide}`;
    const max = `${town.lat + 0.3},${town.lon + 0.3 / wide}`;
    const near = (await search({ text: name, type: "STOP", min, max })).filter((its) => fits(name, its.name, place));
    // The next town can have a square of the same name. So a stop outside the town itself has to be within
    // 10 km, and at least half of its name has to be typed.
    const own = town.areas.findLast((area) => area.adminLevel <= 8 && fits(town.name, area.name));
    const inside = ({ areas }) => !own || areas.some((area) => area.name === own.name && area.adminLevel === own.adminLevel);
    const beside = (its) => Math.hypot(its.lat - town.lat, (its.lon - town.lon) * wide) * 111 < 10
      && words(its.name).length <= 2 * words(name).length;
    const found = near.find(inside) ?? near.find(beside);
    if (found) return found;
  }
  // "Zürich, Bellevue" is the name of the stop itself, and behind the comma can stand a country.
  return (await search({ text, type: "STOP" })).find((its) => plain(its.name) === plain(text)
    || (fits(name, its.name, place) && its.areas.some((area) => plain(area.name) === plain(place))));
}

// "Sol, Madrid" is a stop and a town.
function parts(text) {
  const [, name, place] = /^([^,]+),(.+)$/.exec(text) ?? [null, text, ""];
  return [name.trim(), place.trim()];
}

function words(text) {
  return plain(text).match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

// Whether each word is in the name of the stop. What only says that it is a stop can be missing, and so can the
// town, unless nothing else was typed, as in "Station Road, Cambridge" or "Seoul Station, Seoul".
function fits(typed, name, town = "") {
  const has = words(name);
  const all = (needed) => needed.length > 0 && needed.every((word) =>
    has.some((its) => its.startsWith(word) || (its.length > 2 && word.startsWith(its))));
  const places = words(town);
  const sought = words(typed).filter((word) => !KINDS.has(word));
  const own = sought.filter((word) => !places.includes(word));
  return own.length ? all(own) : all(words(typed)) || all(sought.length ? sought : places);
}

async function departures(stop, n, language, settings) {
  // Entur has the whole timetable of Norway, so Transitous need not be asked.
  const norway = stop.country === "NO" ? await orNothing(inNorway(stop, n)) : [];
  if (norway.length) return norway;

  const { stopTimes } = await ask("stoptimes", { stopId: stop.id, n, language, withAlerts: false });
  const timetable = stopTimes.map(departure);
  const service = SERVICES.find(({ knows, wants }) => (!wants || settings[wants]) && timetable.some(knows));
  if (!service) return timetable;
  const tidy = (name) => (service.tidy ? name.replace(service.tidy, "") : name);
  // What ends here is no departure.
  const tidied = (some) => some.map((its) => ({ ...its, to: tidy(its.to) })).filter(({ to }) => to !== tidy(stop.name));
  const known = tidied(timetable.filter(service.knows));
  const live = tidied(await orNothing(service.ask(known, stop)));

  const rest = [...withoutLive(known, live, service), ...timetable.filter((its) => !service.knows(its))];
  return [...once(live), ...once(rest)].sort((a, b) => (a.time < b.time ? -1 : a.time > b.time ? 1 : 0));
}

// Most services look ahead for an hour or less. So real times replace the timetable only up to the last of
// them, and only for the same line in the same direction at a place that has answered.
function withoutLive(timetable, live, { place, way = ({ direction }) => direction }) {
  const minute = (time) => time.slice(0, 16);
  const groups = new Map();
  for (const its of live) {
    const same = timetable.filter((other) => other.line === its.line && place(other) === its.place);
    const planned = same.filter(({ time }) => its.planned && minute(time) === minute(its.planned));
    const like = planned.length === 1 ? planned[0] : sameDirection(same, its);
    const key = `${its.place} ${its.line} ${its.way ?? (like && way(like))}`;
    if (!groups.has(key)) groups.set(key, { place: its.place, line: its.line, ways: new Set(), last: "" });
    const group = groups.get(key);
    if (like) group.ways.add(way(like));
    // A bus that is a little early stands in the timetable behind its real time.
    const [near] = same.filter((other) => like && way(other) === way(like) && minutes(other, its) < 3)
      .sort((a, b) => minutes(a, its) - minutes(b, its));
    const last = minute(its.planned ?? near?.time ?? its.time);
    if (last > group.last) group.last = last;
  }
  const replaced = timetable.filter((its) => {
    const here = [...groups.values()].filter((group) => group.line === its.line && group.place === place(its));
    const own = here.filter(({ ways }) => ways.has(way(its)));
    // Without a direction of its own, real times whose direction nobody knows count for it.
    return (own.length ? own : here.filter(({ ways }) => !ways.size)).some(({ last }) => minute(its.time) <= last);
  });
  return timetable.filter((its) => !replaced.some((other) => other === its || isTwin(other, its)));
}

// The departure whose direction has the same name, or else a similar one, or else the same platform.
function sameDirection(some, its) {
  return some.find(({ to }) => plain(to) === plain(its.to))
    ?? some.find(({ to }) => fits(to, its.to) || fits(its.to, to))
    ?? some.find(({ platform }) => platform && platform === its.platform);
}

function minutes(one, other) {
  return Math.abs(new Date(one.time) - new Date(other.time)) / 60000;
}

// A bus can call at two of the stops, and then only the first of them counts.
function once(some) {
  const sorted = [...some].sort((a, b) => (a.time < b.time ? -1 : 1));
  return sorted.filter((its, i) => !sorted.slice(0, i).some((other) => isTwin(other, its)));
}

function isTwin(one, other) {
  return Boolean(one.trip) && one.trip === other.trip && one.at !== other.at && minutes(one, other) < 10;
}

// A service that fails must not cost the page, because Transitous has the timetable.
async function orNothing(answer) {
  try {
    return await answer;
  } catch {
    return [];
  }
}

async function json(url, options) {
  const answer = await fetch(url, { headers, ...options });
  if (!answer.ok) throw new Error(`${new URL(url).hostname} answered ${answer.status}`);
  return answer.json();
}

function ask(what, query) {
  return json(`${API}/${what}?${new URLSearchParams(query)}`);
}

// The number that Entur has for the stop. Mostly Transitous has the stop from there, number and all. If
// it has it from a coach company or from Sweden, Entur looks for the same name at the same place.
async function numberInNorway({ id, name, lat, lon }) {
  const known = /NSR:StopPlace:\d+$/.exec(id);
  if (known) return known[0];
  const query = { text: name, layers: "venue", size: 5, "focus.point.lat": lat, "focus.point.lon": lon };
  const places = `${ENTUR}/geocoder/v1/autocomplete?${new URLSearchParams(query)}`;
  const { features } = await json(places, { headers: client });
  const near = features.map((its) => its.properties)
    .find((its) => its.id.startsWith("NSR:StopPlace:") && its.distance < 1); // in kilometres
  return near?.id;
}

async function inNorway(place, n) {
  const id = await numberInNorway(place);
  if (!id) return [];
  const { data } = await json(`${ENTUR}/journey-planner/v3/graphql`, {
    method: "POST",
    headers: { ...client, "content-type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { id, n } }),
  });
  const stop = data?.stopPlace;
  if (!stop) throw new Error(`Entur does not know the stop ${id}`);
  return (stop.parent ?? stop).estimatedCalls.map((its) => ({
    time: utc(its.expectedDepartureTime),
    line: its.serviceJourney.line.publicCode ?? "",
    to: its.destinationDisplay?.frontText ?? "",
    cancelled: its.cancellation,
    platform: its.quay.publicCode || null,
  }));
}

// Transport for London answers for one stop of the buses or one station of the Underground at a time.
async function inLondon(timetable, { id }) {
  // The timetable lacks some lines of the Underground, such as Victoria, so the stop itself is asked too.
  const stops = several([id, ...timetable.map(({ at }) => at)].map(stopInLondon));
  const arrivals = (stop) => orNothing(json(`https://api.tfl.gov.uk/StopPoint/${stop}/Arrivals`));
  const answers = await Promise.all(stops.map(arrivals));
  return answers.flatMap((answer, i) => answer.map((its) => ({
    time: utc(its.expectedArrival),
    line: its.lineName,
    to: its.destinationName ?? its.towards ?? "",
    cancelled: false,
    platform: /Platform (\w+)/.exec(its.platformName)?.[1] ?? null,
    at: stops[i],
    place: stops[i],
    trip: its.vehicleId && `${its.lineName} ${its.vehicleId} ${its.destinationName}`,
  })));
}

function stopInLondon(at) {
  return /_(490.*)$/.exec(at)?.[1] ?? /_940.(ZZ.{5})/.exec(at)?.[1].replace("ZZ", "940GZZ");
}

// Storstockholms Lokaltrafik has numbers of its own, so it has to look for the name of the stop.
async function inStockholm(timetable, { name, lat, lon }) {
  const query = new URLSearchParams({ name_sf: name, type_sf: "any", any_obj_filter_sf: 2 });
  const { locations } = await json(`https://journeyplanner.integration.sl.se/v2/stop-finder?${query}`);
  const near = locations.find(({ coord }) => Math.hypot(coord[0] - lat, (coord[1] - lon) / 2) < 0.005); // 500 m
  if (!near) return [];
  const site = Number(near.id.slice(-7));
  const answer = await json(`https://transport.integration.sl.se/v1/sites/${site}/departures`);
  return answer.departures.map((its) => ({
    time: utc(its.expected ?? its.scheduled, inSummer(its.scheduled) ? "+02:00" : "+01:00"),
    planned: utc(its.scheduled, inSummer(its.scheduled) ? "+02:00" : "+01:00"),
    line: its.line.designation,
    to: its.destination ?? "",
    cancelled: its.state === "CANCELLED",
    platform: its.stop_point.designation || null,
    place: "SL",
    way: its.direction_code,
  }));
}

// From the last Sunday in March to the last one in October.
function inSummer(time) {
  const sunday = (month) => {
    const day = new Date(Date.UTC(time.slice(0, 4), month, 31, 2));
    day.setUTCDate(31 - day.getUTCDay());
    return day;
  };
  const day = new Date(`${time}Z`);
  return day >= sunday(2) && day < sunday(9);
}

async function inVienna(timetable) {
  const query = several(timetable.map(({ at }) => stopInVienna(at))).map((number) => `diva=${number}`).join("&");
  const { data } = await json(`https://www.wienerlinien.at/ogd_realtime/monitor?${query}`);
  const zoned = (time) => utc(time.replace(/(\d\d)$/, ":$1"));
  return data.monitors.flatMap(({ locationStop, lines }) => lines.flatMap((line) => line.departures.departure
    .filter(({ departureTime }) => departureTime.timePlanned)
    .map(({ departureTime, vehicle }) => ({
      time: zoned(departureTime.timeReal ?? departureTime.timePlanned),
      planned: zoned(departureTime.timePlanned),
      line: line.name,
      to: (vehicle?.towards ?? line.towards).trim(),
      cancelled: false,
      platform: line.platform || null,
      place: locationStop.properties.name,
    }))));
}

// The number of a stop in the timetable, as in "at:49:1320:0:6", is also the end of its number here.
function stopInVienna(at) {
  const number = /:49:(\d+)/.exec(at)?.[1];
  return number && `${60200000 + Number(number)}`;
}

// The metro is asked for each line, and the buses of KMB for each stop. Both name the directions only in
// signs or in capitals, so the names come from the timetable.
async function inHongKong(timetable) {
  const places = (kind) => timetable.filter(({ at }) => stopInHongKong(at).startsWith(kind));
  const metro = several(places("MTR").map(({ at, line }) => `line=${line}&sta=${stopInHongKong(at).slice(4)}`), 6);
  const buses = several(places("KMB").map(({ at }) => stopInHongKong(at)), 10);
  const schedule = (query) => orNothing(json(`https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?${query}`));
  const eta = (stop) => orNothing(json(`https://data.etabus.gov.hk/v1/transport/kmb/stop-eta/${stop.slice(4)}`));
  const [trains, etas] = await Promise.all([Promise.all(metro.map(schedule)), Promise.all(buses.map(eta))]);
  const ends = new Map(timetable.map(({ end, to }) => [stopInHongKong(end), to]));
  return [
    ...trains.flatMap(({ data }) => Object.entries(data ?? {})).flatMap(([key, { UP = [], DOWN = [] }]) =>
      [...UP, ...DOWN].map((its) => ({
        time: utc(its.time.replace(" ", "T"), "+08:00"),
        line: key.split("-")[0],
        to: ends.get(`MTR-${its.dest}`) ?? its.dest,
        cancelled: false,
        platform: its.plat,
        place: `MTR-${key.split("-")[1]}`,
      }))),
    ...etas.flatMap(({ data = [] }, i) => data.filter(({ eta }) => eta).map(({ route, dest_en, eta }) => {
      const some = timetable.filter(({ at, line }) => line === route && stopInHongKong(at) === buses[i]);
      const same = sameDirection(some, { to: dest_en }) ?? some[0];
      return same && { ...same, time: utc(eta), place: buses[i], trip: null };
    })).filter(Boolean),
  ];
}

// "MTR-ADM" is a station, "KMB-3007D34FB91FB27E" a stop.
function stopInHongKong(at) {
  const [, kind, name] = /(MTR|KMB)-(?:PLATFORM-)?(\w+)/.exec(at) ?? [];
  return kind ? `${kind}-${name}` : "";
}

// The feed names the journeys as the timetable does.
async function inDenver(timetable) {
  const updates = await realtime("https://www.rtd-denver.com/files/gtfs-rt/TripUpdate.pb", timetable);
  return timetable.map((its) => {
    const update = updates.find(({ trip, at }) => its.trip.endsWith(`_${trip}`) && (!at || its.at.endsWith(`_${at}`)));
    return update && {
      ...its,
      time: update.time || its.time,
      planned: its.time,
      cancelled: update.cancelled,
      place: `${its.at} ${its.trip}`,
    };
  }).filter(Boolean);
}

// What a feed in the form GTFS Realtime says about the stops of these departures:
// https://gtfs.org/documentation/realtime/proto/. A journey that is cancelled as a whole has no stop.
async function realtime(url, timetable) {
  const stops = new Set(timetable.map(({ at }) => at.replace(/^.*_/, "")));
  const answer = await fetch(url, { headers });
  if (!answer.ok) throw new Error(`${new URL(url).hostname} answered ${answer.status}`);
  const updates = [];
  for (const entity of values(await answer.bytes(), 2)) {
    for (const journey of values(entity, 3)) {
      const [about] = values(journey, 1);
      const trip = text(values(about, 1)[0]);
      if (values(about, 4)[0] === 3) updates.push({ trip, cancelled: true });
      for (const call of values(journey, 2)) {
        const at = text(values(call, 4)[0]);
        if (!stops.has(at)) continue;
        const [event] = [...values(call, 3), ...values(call, 2)]; // the departure, otherwise the arrival
        const seconds = event && values(event, 2)[0];
        const time = seconds && utc(new Date(seconds * 1000).toISOString());
        updates.push({ trip, at, time, cancelled: values(call, 5)[0] === 1 });
      }
    }
  }
  return updates;
}

// The values of one field in a message of Protocol Buffers: numbers, or the bytes of texts and messages.
function values(bytes, wanted) {
  const found = [];
  let i = 0;
  const number = () => {
    let [sum, unit] = [0, 1];
    for (; bytes[i] > 127; unit *= 128) sum += (bytes[i++] - 128) * unit;
    return sum + bytes[i++] * unit;
  };
  while (i < bytes.length) {
    const key = number();
    const kind = key % 8;
    const size = kind === 1 ? 8 : kind === 5 ? 4 : kind === 2 ? number() : 0;
    const value = size || kind === 2 ? bytes.subarray(i, i + size) : number();
    i += size;
    if (key >> 3 === wanted) found.push(value);
  }
  return found;
}

function text(bytes) {
  return String.fromCharCode(...bytes ?? []);
}

// No service is asked for more than these in one go.
function several(names, most = 12) {
  return [...new Set(names.filter(Boolean))].slice(0, most);
}

// Like `now`, so that the page can compare them.
function utc(time, zone = "") {
  return new Date(time + zone).toISOString().replace(/\.\d+Z/, "Z");
}

function departure(its) {
  const name = [its.displayName, its.routeShortName].find((name) => name && name !== "?") ?? "";
  // Some directions are the whole journey with its times.
  const to = /\d:\d\d/.test(its.headsign) || !its.headsign ? its.tripTo?.name ?? "" : its.headsign;
  return {
    time: utc(its.place.departure),
    line: name.replace(/ \(\d+\)$/, ""),
    to,
    cancelled: its.cancelled || its.tripCancelled,
    platform: its.place.track?.replace(/ *\(.*\)$/, "") || null,
    numbered: / \(\d+\)$/.test(name),
    // For the services: the stop itself, the last stop, the journey, its direction and the company.
    at: its.place.stopId,
    end: its.tripTo?.stopId ?? "",
    trip: its.tripId,
    direction: its.directionId,
    by: its.agencyName ?? "",
  };
}

// The town as the stop writes it, "Zürich, Bellevue" or "Alexanderplatz (Berlin)", otherwise as the map calls it.
function townOf({ name, areas }) {
  const written = /^(.+?), /.exec(name)?.[1] ?? / \(([^()]+)\)$/.exec(name)?.[1];
  if (written && areas.some((area) => plain(area.name) === plain(written))) return written;
  return areas.find((area) => area.default)?.name ?? "";
}

function plain(name) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ı/g, "i");
}

// At a stop in Berlin nobody needs "(Berlin)" behind each name, and in Zürich no "Zürich, " before it.
function short(name, town) {
  if (town && name.endsWith(` (${town})`)) return name.slice(0, -town.length - 3);
  if (town && name.startsWith(`${town}, `)) return name.slice(town.length + 2);
  return name;
}

// Some German trains come twice, and the second time with their number behind the line: "RE1 (73717)".
function withoutTwins(all) {
  const plain = new Set(all.filter((its) => !its.numbered).map((its) => `${its.line} ${its.time}`));
  return all.filter((its) => !its.numbered || !plain.has(`${its.line} ${its.time}`));
}

// "U5" is a line, "Pankow" a direction, "U5 Hönow" both.
function chosen(wanted, all) {
  const lines = new Set(all.map(({ line }) => line.toLowerCase()));
  return ({ line, to }) => {
    const [its, direction] = [line.toLowerCase(), to.toLowerCase()];
    return !wanted.length || wanted.some((part) => {
      if (lines.has(part)) return its === part;
      if (its && part.startsWith(`${its} `)) return direction.includes(part.slice(its.length + 1).trim());
      return direction.includes(part);
    });
  };
}
