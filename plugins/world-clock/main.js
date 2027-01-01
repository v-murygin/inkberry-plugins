// What the page needs of each city in this hour. All of it stays true until the next full hour, when
// the page is drawn again: so it names no minute.
const DAY = 1440;
const SLEEP = { from: 22 * 60, length: 9 * 60 }; // until 7 in the morning

export function run(event, { data, now }) {
  const time = new Date(now);
  const home = -time.getTimezoneOffset();
  const hour = time.getHours();
  // The full hour here, in seconds. In India and some other countries it lies between two of UTC.
  const start = Math.floor((time.valueOf() / 60000 + home) / 60) * 3600 - home * 60;
  const cities = data.world.cities.map(({ name, offset, hours }) => {
    if (offset === undefined) return { name };
    const ahead = offset - home;
    const from = hour * 60 + ahead; // minutes there, counted from midnight here
    const middle = (((from + 30) % DAY) + DAY) % DAY / 60;
    const weather = hours.findLast((its) => its.time <= start + 1800);
    return {
      name,
      sign: ahead < 0 ? "−" : "+",
      hours: Math.floor(Math.abs(ahead) / 60),
      minutes: Math.abs(ahead) % 60,
      // The filter `time` writes the clock of this home, so these are moved by the difference.
      from: new Date((start + ahead * 60) * 1000).toISOString(),
      to: new Date((start + 3600 + ahead * 60) * 1000).toISOString(),
      day: Math.floor((from + 30) / DAY), // another one than here, if not 0
      part: middle < 7 || middle >= 22 ? "night" : middle < 10 ? "morning" : middle < 18 ? "day" : "evening",
      nights: [-2, -1, 0, 1, 2].map((n) => night(SLEEP.from - ahead + n * DAY)).filter(Boolean),
      weather: weather && start - weather.time < 3600 ? weather : null,
    };
  });
  const marks = [6, 12, 18].map((its) => ({
    at: its / 24 * 100,
    time: new Date(time.getFullYear(), time.getMonth(), time.getDate(), its).toISOString(),
  }));
  return { view: { hour, marks, cities } };
}

// The part of a night that lies in this day here.
function night(from) {
  const begin = Math.max(from, 0);
  const end = Math.min(from + SLEEP.length, DAY);
  return end > begin ? { from: begin, length: end - begin } : null;
}
