// The lessons of today until the last one is over, and then those of the next day that has some.
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MOST = 10;
// Without the end of a lesson it takes 45 minutes, and a day without any times is over at 15:00.
const LESSON = 45;
const OVER = 15 * 60;

const CLOCK = "(\\d{1,2})[:.](\\d{2})(?:\\s*([ap])\\.?m\\b\\.?)?";
const TIME = new RegExp(`^${CLOCK}(?:\\s*[-–]\\s*${CLOCK})?\\s*`, "i");

// The half of the day is "a", "p" or missing for a clock of 24 hours.
function minutes(hour, minute, half) {
  return (half ? (hour % 12) + (/p/i.test(half) ? 12 : 0) : Number(hour)) * 60 + Number(minute);
}

// "8:00-8:45 Maths" gives the minutes since midnight of its beginning and its end, and what follows.
function timeOf(text) {
  const [all, hour, minute, half, endHour, endMinute, endHalf] = text.match(TIME) ?? [""];
  const end = endHour ? minutes(endHour, endMinute, endHalf) : null;
  let start = all ? minutes(hour, minute, half ?? endHalf) : null;
  // In "11:30-12:15 PM" only the end is in the afternoon.
  if (!half && endHalf && start > end) start -= 12 * 60;
  return { start, end, rest: text.slice(all.length) };
}

// "Art (12) / Music" with the week "a", "b" or null gives one lesson, or null for a free one.
function lesson(text, slot, number, week) {
  const own = timeOf(text.trim());
  const time = own.start === null ? slot : own;
  const both = week ? own.rest.split("/") : [own.rest];
  const words = (week === "b" ? both[1] ?? both[0] : both[0]).trim();
  if (!words || /^[-–—]$/.test(words)) return null;
  const [, name, room] = words.match(/^(.+?)\s*\(([^()]*)\)$/) ?? [null, words, null];
  return { number, name, room, start: time?.start ?? null, end: time?.end ?? null };
}

export function run(event, { now, settings, panel }) {
  const time = new Date(now);
  const slots = settings.times.split(/[,;]/).map((text) => timeOf(text.trim()));

  // The weeks count from the day on which a week begins here.
  const weekOf = (day) =>
    Math.floor((Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86400000 + 4 - panel.first_weekday) / 7);
  const [year, month, date] = settings["week-a"].split("-").map(Number);
  const isA = (day) => (weekOf(day) - weekOf(new Date(year, month - 1, date))) % 2 === 0;

  // Two weeks, because a day can have lessons only every other week.
  for (let days = 0; days <= 14; days++) {
    const day = new Date(time.getFullYear(), time.getMonth(), time.getDate() + days);
    const week = settings["week-a"] ? (isA(day) ? "a" : "b") : null;
    const lessons = settings[DAYS[day.getDay()]]
      .split(/[,;]/)
      .map((text, i) => lesson(text, slots[i], i + 1, week))
      .filter(Boolean);
    const last = lessons.at(-1);
    const end = last?.end ?? (last?.start == null ? null : last.start + LESSON);
    if (!lessons.length || (!days && time.getHours() * 60 + time.getMinutes() >= (end ?? OVER))) continue;

    const clock = (minutes) =>
      minutes === null ? null : new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes).toISOString();
    return {
      view: {
        days,
        week,
        date: new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())).toISOString().slice(0, 10),
        end: clock(last.end),
        lessons: lessons.slice(0, MOST).map((one) => ({ ...one, start: clock(one.start) })),
      },
    };
  }
  return { view: { lessons: [] } };
}
