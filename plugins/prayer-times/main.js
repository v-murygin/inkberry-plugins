// The times follow from the height of the sun, whose place comes from the short series of Jean Meeus,
// "Astronomical Algorithms", chapter 25.
const MINUTE = 60000;
const DAY = 1440 * MINUTE;
const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
const tan = (degrees) => Math.tan((degrees * Math.PI) / 180);
const asin = (x) => (Math.asin(x) * 180) / Math.PI;
const acos = (x) => (Math.acos(x) * 180) / Math.PI;
const atan2 = (y, x) => (Math.atan2(y, x) * 180) / Math.PI;

// How far the sun is below the horizon at Fajr and at Isha, in degrees. `after` is Isha in minutes after
// Maghrib instead, `dusk` the same angle for Maghrib, and `add` what an authority adds by custom, in
// minutes, to Fajr, sunrise, Dhuhr, Asr, Maghrib and Isha. For Malaysia, Singapore and Indonesia these
// minutes are measured from their own timetables.
const METHODS = {
  mwl: { fajr: 18, isha: 17 },
  isna: { fajr: 15, isha: 15 },
  egypt: { fajr: 19.5, isha: 17.5 },
  makkah: { fajr: 18.5, after: 90, ramadan: 120 },
  karachi: { fajr: 18, isha: 18 },
  turkey: { fajr: 18, isha: 17, add: [0, -7, 5, 4, 7, 0] },
  malaysia: { fajr: 18, isha: 18, add: [0.5, -0.9, 2.5, 1.5, 1.5, 1.5] },
  singapore: { fajr: 20, isha: 18, add: [0.5, 0.5, 1.6, 0.5, 0.5, 0.5] },
  indonesia: { fajr: 20, isha: 18, add: [2.5, -3.2, 3.5, 2.6, 3.2, 2.5] },
  dubai: { fajr: 18.2, isha: 18.2, add: [0, -3, 3, 3, 3, 0] },
  kuwait: { fajr: 18, isha: 17.5 },
  qatar: { fajr: 18, after: 90 },
  morocco: { fajr: 19, isha: 17 },
  france: { fajr: 12, isha: 12 },
  russia: { fajr: 16, isha: 15 },
  tehran: { fajr: 17.7, isha: 14, dusk: 4.5 },
};

// The part of the night that Fajr and Isha may take where it does not get dark enough.
const NIGHT = { angle: (angle) => angle / 60, seventh: () => 1 / 7, middle: () => 1 / 2 };

// The sun at a moment: its declination in degrees, and by how many minutes it is ahead of the clock.
function sun(time) {
  const t = (time / DAY - 10957.5) / 36525;
  const mean = 280.46646 + 36000.76983 * t;
  const M = 357.52911 + 35999.05029 * t;
  const node = 125.04 - 1934.136 * t;
  const long = mean + (1.914602 - 0.004817 * t) * sin(M) + 0.019993 * sin(2 * M) + 0.000289 * sin(3 * M)
    - 0.00569 - 0.00478 * sin(node);
  const tilt = 23.439291 - 0.0130042 * t + 0.00256 * cos(node);
  const right = atan2(cos(tilt) * sin(long), cos(long));
  const ahead = ((((mean - 0.0057183 - right + 180) % 360) + 360) % 360) - 180;
  return { declination: asin(sin(tilt) * sin(long)), ahead: ahead * 4 };
}

// The times of the day that has this noon, in the order of `add` above.
function timesOf(noon, latitude, method, shadow, night, isRamadan) {
  // The moment at which the sun stands at `height`, before (-1) or after (1) noon. NaN if it never does.
  const at = (height, side) => {
    let time = noon;
    for (let i = 0; i < 5; i++) {
      const { declination, ahead } = sun(time);
      const hours = acos((sin(height) - sin(latitude) * sin(declination)) / (cos(latitude) * cos(declination)));
      time = noon - ahead * MINUTE + side * hours * 4 * MINUTE;
    }
    return time;
  };
  const sunrise = at(-0.833, -1);
  const sunset = at(-0.833, 1);
  const dark = DAY - (sunset - sunrise);
  const most = (angle) => NIGHT[night](angle) * dark;
  const early = at(-method.fajr, -1);
  const fajr = early > sunrise - most(method.fajr) ? early : sunrise - most(method.fajr);
  const maghrib = method.dusk ? at(-method.dusk, 1) || sunset : sunset;
  let isha = maghrib + (isRamadan && method.ramadan ? method.ramadan : method.after) * MINUTE;
  if (method.isha) {
    const late = at(-method.isha, 1);
    isha = late < sunset + most(method.isha) ? late : sunset + most(method.isha);
  }
  // At Asr a shadow is once or twice as long as the thing itself, on top of what it was at noon.
  const asr = at(atan2(1, shadow + tan(Math.abs(latitude - sun(noon).declination))), 1);
  const add = method.add ?? [0, 0, 0, 0, 0, 0];
  const all = [fajr, sunrise, noon - sun(noon).ahead * MINUTE, asr, maghrib, isha]
    .map((time, i) => Math.round(time / MINUTE + add[i]) * MINUTE);
  return all.some(Number.isNaN) ? null : all;
}

// The calendar Umm al-Qura from 1 Muharram 1448, 16 June 2026, to 1477. In the number of a year, the
// lowest bit is its first month; a month with its bit has 30 days, and one without it 29.
const FIRST = Date.UTC(2026, 5, 16);
const YEARS = [
  0xada, 0x6d4, 0x6a5, 0xb27, 0xa4d, 0x4ad, 0x56d, 0xb5a, 0x754, 0xf49, 0xe92, 0xd26, 0xa56, 0x356, 0x6b5,
  0xbaa, 0xb92, 0xb25, 0x68b, 0xa9b, 0x55a, 0xada, 0x5b4, 0xda9, 0xb52, 0xa9a, 0x536, 0x276, 0x575, 0xaf2,
];

function hijri(date) {
  let left = Math.round((date - FIRST) / DAY);
  if (left < 0) return null;
  for (const [i, year] of YEARS.entries()) {
    for (let month = 1; month <= 12; month++) {
      const length = year & (1 << (month - 1)) ? 30 : 29;
      if (left < length) return { day: left + 1, month, year: 1448 + i };
      left -= length;
    }
  }
  return null;
}

const SHIFT = { before: -1, same: 0, after: 1 };

// The page for the day that lies `days` from today.
function page(days, now, place, settings) {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12);
  const date = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate());
  // Noon by the sun, without the few minutes that it is ahead or behind, on this day of the clock.
  let noon = date + DAY / 2 - place.longitude * 4 * MINUTE;
  noon += Math.round((day.getTime() - noon) / DAY) * DAY;

  const moon = hijri(date + SHIFT[settings.hijri] * DAY);
  const shadow = settings.asr === "hanafi" ? 2 : 1;
  const at = (latitude) =>
    timesOf(noon, latitude, METHODS[settings.method], shadow, settings.night, moon?.month === 9);
  // Where the sun does not rise or set on this day, the times of the 45th degree count: that is what
  // the Islamic Fiqh Council in Makkah named for the far north.
  const times = at(place.latitude) ?? at(Math.sign(place.latitude) * 45);
  return { days, date: new Date(date).toISOString().slice(0, 10), hijri: moon, times };
}

export function run(event, { now, data, settings }) {
  const time = new Date(now);
  // Isha can be after midnight, and after Isha the page is about tomorrow.
  const shown = [-1, 0, 1].map((days) => page(days, time, data.place, settings)).find(({ times }) => times[5] > time);
  const names = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const list = shown.times.map((at, i) => ({ name: names[i], time: new Date(at).toISOString() }));
  const next = list.find((one) => one.name !== "sunrise" && Date.parse(one.time) > time);
  return { view: { ...shown, times: list, next: next.name, at: next.time } };
}
