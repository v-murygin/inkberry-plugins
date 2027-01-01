// Finds the stop by its name, and then asks what departs there.
const API = "https://api.transitous.org/api/v1";
// Transitous wants each program to say its name, its version and where its makers can be reached.
const headers = { "user-agent": "inkberry-transit/1.0.1 (https://github.com/v-murygin/inkberry-plugins)" };

export async function load({ settings, panel, now }) {
  // Without English, names in Japan and elsewhere come in signs that no panel can draw.
  const language = `${panel.language.split("-")[0]},en`;
  const text = settings.stop.trim();
  if (!text) throw new Error("type the name of a stop");
  const [stop] = await ask("geocode", { text, language, type: "STOP", numResults: 1 });
  if (!stop) throw new Error(`no stop is called "${text}"`);

  const wanted = settings.only.toLowerCase().split(",").map((part) => part.trim()).filter(Boolean);
  // A line that runs seldom can stand far behind the others of a large station.
  const n = wanted.length ? 250 : 100;
  const answer = await ask("stoptimes", { stopId: stop.id, n, language, withAlerts: false });
  const town = townOf(stop);
  const end = new Date(now).valueOf() + 24 * 3600 * 1000;
  // What ends here is in the answer too at some stations.
  const leaving = answer.stopTimes.filter((its) => its.headsign !== stop.name);
  const all = withoutTwins(leaving.map((its) => departure(its, town)))
    .filter(({ time }) => new Date(time).valueOf() < end);
  if (!all.length) throw new Error(`nothing departs from ${stop.name} in the next 24 hours`);

  const lines = new Map();
  for (const its of all.filter(chosen(wanted, all))) {
    const key = `${its.line} ${its.to}`;
    if (!lines.has(key)) lines.set(key, { line: its.line, to: its.to, times: [] });
    const { times } = lines.get(key);
    if (times.length < 8 && !times.some(({ time }) => time === its.time)) {
      times.push({ time: its.time, cancelled: its.cancelled, platform: its.platform });
    }
  }
  if (!lines.size) {
    const names = [...new Set(all.map(({ line }) => line))].filter(Boolean).slice(0, 12);
    throw new Error(`no line or direction here fits "${settings.only}"; the next lines: ${names.join(", ")}`);
  }
  return { stop: short(stop.name, town), town, lines: [...lines.values()].slice(0, 12) };
}

async function ask(what, query) {
  const answer = await fetch(`${API}/${what}?${new URLSearchParams(query)}`, { headers });
  if (!answer.ok) throw new Error(`Transitous answered ${answer.status}`);
  return answer.json();
}

function departure(its, town) {
  const name = [its.displayName, its.routeShortName].find((name) => name && name !== "?") ?? "";
  // Some directions are the whole journey with its times.
  const to = /\d:\d\d/.test(its.headsign) || !its.headsign ? its.tripTo?.name ?? "" : its.headsign;
  return {
    time: new Date(its.place.departure).toISOString().replace(".000Z", "Z"),
    line: name.replace(/ \(\d+\)$/, ""),
    to: short(to, town),
    cancelled: its.cancelled || its.tripCancelled,
    platform: its.place.track?.replace(/ *\(.*\)$/, "") || null,
    numbered: / \(\d+\)$/.test(name),
  };
}

// The town as the stop writes it, "Zürich, Bellevue" or "Alexanderplatz (Berlin)", otherwise as the map calls it.
function townOf({ name, areas }) {
  const written = /^(.+?), /.exec(name)?.[1] ?? / \(([^()]+)\)$/.exec(name)?.[1];
  if (written && areas.some((area) => plain(area.name) === plain(written))) return written;
  return areas.find((area) => area.default)?.name ?? "";
}

function plain(name) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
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
