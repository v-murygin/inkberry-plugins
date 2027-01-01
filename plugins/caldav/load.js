// The events of the next days from the calendars of a CalDAV server. It only reads.
const DAY = 24 * 3600 * 1000;
const DAYS = 30;
const MOST_CALENDARS = 12;
const MOST_EVENTS = 60;

export async function load({ settings, now, panel }) {
  const ask = asker(settings);
  const all = await calendars(ask, settings.address);
  const wanted = settings.calendars.split(",").map((name) => name.trim()).filter(Boolean);
  const isCalled = (name) => (calendar) => plain(calendar.name) === plain(name);
  const chosen = all.filter((calendar) => !wanted.length || wanted.some((name) => isCalled(name)(calendar)));
  if (!all.length) throw new Error("This server has no calendars for this name");
  if (!chosen.length) throw new Error(`No calendar is called like that. There are: ${all.map(({ name }) => name).join(", ")}`);

  const today = new Date(now);
  const midnight = (after) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + after).getTime();
  const range = { from: midnight(0), to: midnight(DAYS) };
  const shown = chosen.slice(0, MOST_CALENDARS);
  const askAll = (calendars, expands) => Promise.allSettled(calendars.map((calendar) => events(ask, calendar, range, panel.time_zone, expands)));
  // Not every server can write out the repeats. The first calendar shows it, so that no request is wasted on the others.
  const first = await askAll(shown.slice(0, 1), true);
  const answers = first[0].value ? [...first, ...(await askAll(shown.slice(1), true))] : await askAll(shown, false);
  const failed = shown.filter((_, i) => answers[i].status === "rejected");
  if (failed.length === shown.length) throw answers[0].reason;

  const found = answers.flatMap(({ value }) => value ?? []).filter((event) => event.until > iso(new Date(now)));
  // The same day, entered in two calendars, stands there once.
  const key = ({ first, last, start, end, title }) => [first, start ?? "", last, end ?? "", title].join("\n");
  const different = [...new Map(found.map((event) => [key(event), event])).entries()].sort(([a], [b]) => (a < b ? -1 : 1));
  return {
    events: different.slice(0, MOST_EVENTS).map(([, event]) => event),
    missing: [...wanted.filter((name) => !all.some(isCalled(name))), ...failed.map(({ name }) => name)],
  };
}

const plain = (text) => text.trim().toLowerCase();

// ---- The server

const PROPERTIES = `<d:propfind xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav"><d:prop>
<d:resourcetype/><d:displayname/><d:current-user-principal/><c:calendar-home-set/><c:supported-calendar-component-set/>
</d:prop></d:propfind>`;

const query = (from, to, expands) => `<c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
<d:prop><c:calendar-data>${expands ? `<c:expand start="${from}" end="${to}"/>` : ""}</c:calendar-data></d:prop>
<c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"><c:time-range start="${from}" end="${to}"/></c:comp-filter></c:comp-filter></c:filter>
</c:calendar-query>`;

function asker({ user, password }) {
  if (!user.trim()) throw new Error("Enter your user name");
  const both = new TextEncoder().encode(`${user.trim()}:${password}`);
  const authorization = `Basic ${btoa(String.fromCharCode(...both))}`;
  return async (url, method, depth, body) => {
    const answer = await fetch(url, {
      method,
      headers: { authorization, depth, "content-type": "application/xml; charset=utf-8" },
      body: `<?xml version="1.0" encoding="utf-8"?>\n${body}`,
    });
    if (answer.status === 401) {
      const ways = answer.headers.get("www-authenticate") ?? "";
      if (/digest/i.test(ways) && !/basic/i.test(ways)) throw new Error("The server wants the sign-in called Digest: switch it to Basic there");
      throw new Error("The server refused the name or the password");
    }
    return answer;
  };
}

// The address can be that of the server, of a person, or of one calendar.
async function calendars(ask, address) {
  for (const url of [address, new URL("/.well-known/caldav", address)]) {
    const [its] = await properties(ask, url, "0");
    if (its?.isCalendar) return [its];
    const home = its?.home ?? (its?.principal && (await properties(ask, its.principal, "0"))[0]?.home);
    if (home) return (await properties(ask, home, "1")).filter(({ isCalendar }) => isCalendar);
  }
  throw new Error("There are no calendars at this address: enter the one that your server shows for CalDAV");
}

async function properties(ask, url, depth) {
  const answer = await ask(url, "PROPFIND", depth, PROPERTIES);
  // 501 is a server that knows no calendars at this place.
  if (answer.status >= 500 && answer.status !== 501) throw new Error(`The server answered ${answer.status}`);
  if (answer.status !== 207) return [];
  const leads = (text) => text && link(tag(text, "href"), answer.url);
  return tags(read(await answer.text()), "response").map((response) => {
    const known = tags(response, "propstat").filter((part) => / 200\b/.test(tag(part, "status"))).join("");
    const kinds = tag(known, "supported-calendar-component-set") ?? "";
    const href = link(tag(response, "href"), answer.url);
    return {
      url: href,
      name: text(tag(known, "displayname") ?? "") || decodeURIComponent(href.replace(/\/$/, "").split("/").at(-1)),
      isCalendar: /<calendar[\s/>]/.test(tag(known, "resourcetype") ?? "") && (!/<comp\s/.test(kinds) || /["']VEVENT["']/.test(kinds)),
      principal: leads(tag(known, "current-user-principal")),
      home: leads(tag(known, "calendar-home-set")),
    };
  });
}

// A server behind another one often does not know its own name, so only iCloud may name another host.
function link(href, base) {
  if (!href) return undefined;
  const url = new URL(text(href), base);
  return url.hostname.endsWith(".icloud.com") ? url.href : new URL(url.pathname, base).href;
}

async function events(ask, { url, name }, { from, to }, zone, expands) {
  const stamp = (time) => iso(new Date(time)).replace(/[-:]/g, "");
  const answer = await ask(url, "REPORT", "1", query(stamp(from), stamp(to), expands));
  if (answer.status !== 207) throw new Error(`The server answered ${answer.status} for a calendar`);
  return tags(read(await answer.text()), "calendar-data").flatMap((file) => inFile(text(file), from, to, zone)).map((event) => ({ calendar: name, ...event }));
}

// ---- XML, whose names can have any prefix

const read = (xml) => xml.replace(/<(\/?)[\w.-]+:/g, "<$1");
const tags = (xml, name) => [...xml.matchAll(new RegExp(`<${name}(?:\\s[^>]*)?(?:/>|>([\\s\\S]*?)</${name}>)`, "g"))].map((found) => found[1] ?? "");
const tag = (xml, name) => tags(xml, name)[0];

const SIGNS = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };
function text(xml) {
  const whole = /^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/.exec(xml);
  if (whole) return whole[1].trim();
  return xml.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (all, hex, number, name) =>
    hex || number ? String.fromCodePoint(hex ? parseInt(hex, 16) : Number(number)) : SIGNS[name] ?? all).trim();
}

// ---- iCalendar, RFC 5545
// `wall` is what a clock on the wall shows, as if it were UTC, and a day is counted from 1970.

function inFile(file, from, to, place) {
  const calendar = { name: "", lines: [], parts: [] };
  const open = [calendar];
  for (const line of file.replace(/\r?\n[ \t]/g, "").split(/\r?\n/)) {
    const [, name, details, value] = /^([^;:]+)((?:"[^"]*"|[^":])*):(.*)$/.exec(line) ?? [];
    if (name === "BEGIN") {
      const part = { name: value, lines: [], parts: [] };
      open.at(-1).parts.push(part);
      open.push(part);
    } else if (name === "END") {
      if (open.length > 1) open.pop();
    } else if (name) {
      open.at(-1).lines.push({ name: name.toUpperCase(), details, value });
    }
  }
  const parts = calendar.parts.flatMap((its) => its.parts);
  const zones = new Map(parts.filter(({ name }) => name === "VTIMEZONE").map((zone) => [one(zone, "TZID")?.value, clock(zone)]));
  // That of the panel is known best. A name that nobody explains means the same one.
  const zoneOf = (name) => (!name || name.endsWith(place) ? here : zones.get(name) ?? (/^(Etc\/)?(UTC|GMT)$/.test(name) ? utc : here));
  const entries = parts.filter(({ name }) => name === "VEVENT").map((part) => entry(part, zoneOf)).filter(Boolean);
  const moved = new Set(entries.filter(({ replaces }) => replaces).map(({ uid, replaces }) => `${uid} ${replaces.time}`));
  return entries
    .filter(({ isCancelled }) => !isCancelled)
    .flatMap((its) => starts(its, from, to).filter(({ time }) => its.replaces || !moved.has(`${its.uid} ${time}`)).map((start) => view(its, start)))
    .filter(({ first, last }) => last >= dayOf(new Date(from)) && first < dayOf(new Date(to)));
}

const one = (part, name) => part.lines.find((line) => line.name === name);

function entry(part, zoneOf) {
  const times = (name) => part.lines.filter((line) => line.name === name)
    .flatMap(({ details, value }) => value.split(",").map((text) => when(text, zoneOf(/;TZID="?([^";]+)/i.exec(details)?.[1]))))
    .filter(Boolean);
  const [start] = times("DTSTART");
  if (!start) return null;
  const words = (name) => (one(part, name)?.value ?? "").replace(/\\([\\;,nN])/g, (_, sign) => (/n/i.test(sign) ? " " : sign)).trim();
  const [end] = times("DTEND");
  const length = end ? (start.isDay ? end.wall - start.wall : end.time - start.time) : duration(one(part, "DURATION")?.value);
  return {
    uid: one(part, "UID")?.value,
    start,
    length: start.isDay ? Math.max(length, DAY) : Math.max(length, 0),
    title: words("SUMMARY"),
    location: words("LOCATION") || null,
    rule: one(part, "RRULE")?.value,
    more: times("RDATE"),
    without: times("EXDATE"),
    replaces: times("RECURRENCE-ID")[0],
    isCancelled: one(part, "STATUS")?.value.toUpperCase() === "CANCELLED",
  };
}

function when(text, zone) {
  const [, year, month, day, hour, minute, second, isUtc] = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z?))?/.exec(text) ?? [];
  if (!year) return null;
  const wall = Date.UTC(year, month - 1, day, hour ?? 0, minute ?? 0, second ?? 0);
  return at(wall, isUtc ? utc : hour ? zone : here, !hour);
}

const at = (wall, zone, isDay) => ({ wall, zone, isDay, time: zone(wall) });

const utc = (wall) => wall;

function here(wall) {
  const its = new Date(wall);
  return new Date(its.getUTCFullYear(), its.getUTCMonth(), its.getUTCDate(), its.getUTCHours(), its.getUTCMinutes(), its.getUTCSeconds()).getTime();
}

function duration(text = "") {
  const [, sign, weeks = 0, days = 0, hours = 0, minutes = 0, seconds = 0] =
    /^([+-]?)P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(text) ?? [];
  const length = ((weeks * 7 + Number(days)) * 24 * 3600 + hours * 3600 + minutes * 60 + Number(seconds)) * 1000;
  return sign === "-" ? 0 : length;
}

// All times at which an entry begins, as far as they matter here.
function starts(its, from, to) {
  const { start, rule, more, without, length } = its;
  if (!rule && !more.length) return [start];
  const first = Math.floor(start.wall / DAY);
  const clockTime = start.wall - first * DAY;
  const days = rule ? repeats(rule, first, Math.floor((from - length) / DAY) - 1, Math.floor(to / DAY) + 2) : [first];
  const until = when(/UNTIL=([^;]+)/.exec(rule)?.[1] ?? "", start.zone);
  const isOut = (time) => without.some((out) => (out.isDay || time.isDay ? Math.floor(out.wall / DAY) === Math.floor(time.wall / DAY) : out.time === time.time));
  const isLate = (time) => until && (until.isDay ? time.wall >= until.wall + DAY : time.time > until.time);
  return [...days.map((day) => at(day * DAY + clockTime, start.zone, start.isDay)).filter((time) => !isLate(time)), ...more].filter((time) => !isOut(time));
}

function view({ start, length, title, location }, { wall, time, isDay }) {
  if (isDay) {
    const last = wall + length - DAY;
    return { title, location, first: iso(new Date(wall)).slice(0, 10), last: iso(new Date(last)).slice(0, 10), start: null, end: null, until: iso(new Date(here(last + DAY))) };
  }
  const end = time + length;
  return { title, location, first: dayOf(new Date(time)), last: dayOf(new Date(Math.max(time, end - 1))), start: iso(new Date(time)), end: iso(new Date(end)), until: iso(new Date(end)) };
}

// Without parts of a second, as the page has `now`.
const iso = (date) => date.toISOString().replace(/\.\d+/, "");
const dayOf = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((number) => String(number).padStart(2, "0")).join("-");

// What a file says itself about a time zone: when which offset begins.
function clock({ parts }) {
  const offset = (text) => (text[0] === "-" ? -1 : 1) * (Number(text.slice(1, 3)) * 60 + Number(text.slice(3, 5))) * 60000;
  const changes = parts.filter((part) => one(part, "DTSTART") && one(part, "TZOFFSETTO")).map((part) => ({
    start: when(one(part, "DTSTART").value, here).wall,
    to: offset(one(part, "TZOFFSETTO").value),
    rule: one(part, "RRULE")?.value,
    more: part.lines.filter(({ name }) => name === "RDATE").flatMap(({ value }) => value.split(",")).map((text) => when(text, here)?.wall),
    years: {},
  }));
  const known = new Map();
  const begins = ({ start, rule, more, years }, wall) => {
    const first = Math.floor(start / DAY);
    const year = new Date(wall).getUTCFullYear();
    years[year] ??= rule ? repeats(rule, first, Date.UTC(year - 1, 0) / DAY, Date.UTC(year + 1, 0) / DAY) : [first];
    return Math.max(...[...years[year].map((its) => its * DAY + start - first * DAY), ...more].filter((its) => its <= wall), -Infinity);
  };
  return (wall) => {
    if (!known.has(wall)) {
      const [last] = changes.map((change) => ({ ...change, since: begins(change, wall) })).sort((a, b) => b.since - a.since || a.start - b.start);
      known.set(wall, last?.to ?? 0);
    }
    return wall - known.get(wall);
  };
}

const WEEK = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

// The days from `from` to before `to` of a rule such as `FREQ=MONTHLY;BYDAY=-1FR`.
function repeats(text, start, from, to) {
  const rule = Object.fromEntries(text.toUpperCase().split(";").filter(Boolean).map((part) => part.split("=")));
  const list = (key) => (rule[key] ? rule[key].split(",") : []);
  const numbers = (key) => list(key).map(Number);
  const date = (day) => new Date(day * DAY);
  const week = WEEK.indexOf(rule.WKST ?? "MO");
  // The number of the period in which a day lies, and the first day of a period.
  const [number, begin] = {
    DAILY: [(day) => day, (n) => n],
    WEEKLY: [(day) => Math.floor((day + 4 - week) / 7), (n) => n * 7 + week - 4],
    MONTHLY: [(day) => (date(day).getUTCFullYear() - 1970) * 12 + date(day).getUTCMonth(), (n) => Date.UTC(1970, n) / DAY],
    YEARLY: [(day) => date(day).getUTCFullYear(), (n) => Date.UTC(n, 0) / DAY],
  }[rule.FREQ] ?? [];
  if (!number || rule.BYWEEKNO || rule.BYYEARDAY) return [start];

  const months = numbers("BYMONTH");
  const monthDays = numbers("BYMONTHDAY");
  const weekDays = list("BYDAY").map((its) => [parseInt(its, 10) || 0, WEEK.indexOf(its.slice(-2))]);
  const positions = numbers("BYSETPOS");
  if (rule.FREQ === "WEEKLY" && !weekDays.length) weekDays.push([0, date(start).getUTCDay()]);
  if (/MONTHLY|YEARLY/.test(rule.FREQ) && !weekDays.length && !monthDays.length) {
    monthDays.push(date(start).getUTCDate());
    if (rule.FREQ === "YEARLY" && !months.length) months.push(date(start).getUTCMonth() + 1);
  }
  const inYear = rule.FREQ === "YEARLY" && !months.length;
  const fits = (day) => {
    const its = date(day);
    const [year, month] = [its.getUTCFullYear(), its.getUTCMonth()];
    if (months.length && !months.includes(month + 1)) return false;
    const end = Date.UTC(year, month + 1) / DAY;
    if (monthDays.length && !monthDays.includes(its.getUTCDate()) && !monthDays.includes(day - end)) return false;
    if (!weekDays.length) return true;
    // The third from the beginning, or from the end of the month or year.
    const [first, last] = inYear ? [Date.UTC(year, 0) / DAY, Date.UTC(year + 1, 0) / DAY] : [Date.UTC(year, month) / DAY, end];
    return weekDays.some(([nth, name]) => name === its.getUTCDay()
      && (!nth || nth === Math.floor((day - first) / 7) + 1 || nth === -Math.floor((last - 1 - day) / 7) - 1));
  };

  const every = Number(rule.INTERVAL) || 1;
  const most = Number(rule.COUNT) || Infinity;
  const until = rule.UNTIL ? Math.floor(when(rule.UNTIL, here).wall / DAY) + 1 : Infinity;
  const found = start >= from && start < to ? [start] : [];
  let count = 1;
  // Only a rule that counts has to be followed from its beginning.
  const skipped = most < Infinity ? 0 : Math.max(0, Math.floor((number(from) - number(start)) / every));
  for (let n = number(start) + skipped * every; begin(n) < to; n += every) {
    let days = [];
    for (let day = begin(n); day < begin(n + 1); day++) if (fits(day)) days.push(day);
    if (positions.length) days = days.filter((_, i) => positions.includes(i + 1) || positions.includes(i - days.length));
    for (const day of days) {
      if (day <= start) continue;
      if (day > until || count >= most) return found;
      count += 1;
      if (day >= from && day < to) found.push(day);
    }
  }
  return found;
}
