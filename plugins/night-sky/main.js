// What can be seen with the naked eye tonight. Every five minutes from noon to noon it calculates where the sun,
// the moon and five planets stand. The planets follow the "Approximate Positions of the Planets" of JPL,
// the moon Jean Meeus, "Astronomical Algorithms", chapter 47.
const DAY = 86400000;
const STEP = 300000;
const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
const atan2 = (y, x) => (Math.atan2(y, x) * 180) / Math.PI;
const asin = (x) => (Math.asin(Math.max(-1, Math.min(1, x))) * 180) / Math.PI;
const turn = (degrees) => ((degrees % 360) + 360) % 360;
// Centuries since noon of 1 January 2000. The clocks are 69 seconds behind the even time of the sky.
const centuries = (time) => ((time + 69000) / DAY - 10957.5) / 36525;

// Half the long axis, eccentricity, inclination, mean longitude, perihelion and node in 2000, and their change in a century.
const PLANETS = {
  mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
};
const EARTH = [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0];
// How bright each one is, by the angle between the sun and us as it sees them.
const LIGHT = {
  mercury: (i) => -0.42 + 0.038 * i - 0.000273 * i ** 2 + 0.000002 * i ** 3,
  venus: (i) => -4.4 + 0.0009 * i + 0.000239 * i ** 2 - 0.00000065 * i ** 3,
  mars: (i) => -1.52 + 0.016 * i,
  jupiter: (i) => -9.4 + 0.005 * i,
  saturn: () => -9.3, // with its rings half open
};

// How often D, M, N and F go into the angle, and the size in degrees: of the moon's longitude, then of its latitude.
const LONGITUDE = [
  [0, 0, 1, 0, 6.288774], [2, 0, -1, 0, 1.274027], [2, 0, 0, 0, 0.658314], [0, 0, 2, 0, 0.213618], [0, 1, 0, 0, -0.185116],
  [0, 0, 0, 2, -0.114332], [2, 0, -2, 0, 0.058793], [2, -1, -1, 0, 0.057066], [2, 0, 1, 0, 0.053322], [2, -1, 0, 0, 0.045758],
  [0, 1, -1, 0, -0.040923], [1, 0, 0, 0, -0.03472], [0, 1, 1, 0, -0.030383],
];
const LATITUDE = [
  [0, 0, 0, 1, 5.128122], [0, 0, 1, 1, 0.280602], [0, 0, 1, -1, 0.277693], [2, 0, 0, -1, 0.173237],
  [2, 0, -1, 1, 0.055413], [2, 0, -1, -1, 0.046271], [2, 0, 0, 1, 0.032573], [0, 0, 2, 1, 0.017198],
];

// The large meteor showers, with 18 or more an hour: where the sun stands at the most of them, where they seem to
// come from, and how many one person would see at most. From the calendar of the International Meteor Organization.
const SHOWERS = [
  ["quadrantids", 283.15, 230, 49, 80], ["lyrids", 32.32, 271, 34, 18], ["eta_aquariids", 45.5, 338, -1, 50],
  ["delta_aquariids", 128, 340, -16, 25], ["perseids", 140, 48, 58, 110], ["orionids", 208, 95, 16, 20], ["geminids", 262.2, 112, 33, 150],
];

// From the sun, in the plane of the ecliptic of 2000.
function orbit([a0, e0, i0, l0, w0, n0, a1, e1, i1, l1, w1, n1], t) {
  const [a, e, i, l, w, n] = [a0 + a1 * t, e0 + e1 * t, i0 + i1 * t, l0 + l1 * t, w0 + w1 * t, n0 + n1 * t];
  const m = turn(l - w);
  let k = m + (e * 180 * sin(m)) / Math.PI;
  for (let round = 0; round < 4; round++) k -= (k - (e * 180 * sin(k)) / Math.PI - m) / (1 - e * cos(k));
  const x = a * (cos(k) - e);
  const y = a * Math.sqrt(1 - e * e) * sin(k);
  const u = atan2(y, x) + w - n;
  const r = Math.hypot(x, y);
  return [r * (cos(n) * cos(u) - sin(n) * sin(u) * cos(i)), r * (sin(n) * cos(u) + cos(n) * sin(u) * cos(i)), r * sin(u) * sin(i)];
}

// From longitude and latitude in the ecliptic of today to right ascension and declination.
function equator(longitude, latitude) {
  const tilt = 23.436;
  return [
    atan2(sin(longitude) * cos(tilt) - (sin(latitude) / cos(latitude)) * sin(tilt), cos(longitude)),
    asin(sin(latitude) * cos(tilt) + cos(latitude) * sin(tilt) * sin(longitude)),
  ];
}

// The ecliptic turns by 1.4 degrees in a century.
const turned = (longitude, t) => longitude + 1.39697 * t;

function planet(name, earth, t) {
  const own = orbit(PLANETS[name], t);
  const [x, y, z] = own.map((its, at) => its - earth[at]);
  const [from_sun, from_us, ours] = [Math.hypot(...own), Math.hypot(x, y, z), Math.hypot(...earth)];
  const phase = (Math.acos((from_sun ** 2 + from_us ** 2 - ours ** 2) / (2 * from_sun * from_us)) * 180) / Math.PI;
  return { sky: equator(turned(atan2(y, x), t), atan2(z, Math.hypot(x, y))), light: LIGHT[name](phase) + 5 * Math.log10(from_sun * from_us) };
}

function moon(t) {
  const D = 297.8501921 + 445267.1114034 * t;
  const M = 357.5291092 + 35999.0502909 * t;
  const N = 134.9633964 + 477198.8675055 * t;
  const F = 93.272095 + 483202.0175233 * t;
  const sum = (terms) => terms.reduce((all, [d, m, n, f, size]) => all + size * sin(d * D + m * M + n * N + f * F), 0);
  return [218.3164477 + 481267.88123421 * t + sum(LONGITUDE), sum(LATITUDE)];
}

// Height above the horizon, and the direction from north over east.
function look([ascension, declination], time, { latitude, longitude }) {
  const angle = 280.46061837 + 360.98564736629 * (time / DAY - 10957.5) + longitude - ascension;
  return [
    asin(sin(latitude) * sin(declination) + cos(latitude) * cos(declination) * cos(angle)),
    turn(180 + atan2(sin(angle), cos(angle) * sin(latitude) - (sin(declination) / cos(declination)) * cos(latitude))),
  ];
}

// How deep the sun has to be before the eye finds a planet of this light.
function dusk(light) {
  return light < -3 ? -3 : light < -1.5 ? -5 : light < 0.5 ? -7 : light < 1.5 ? -9 : -11;
}

// The longest run of steps for which `test` holds, as the first and the last one.
function longest(steps, test) {
  return runs(steps, test).sort((one, other) => other[1] - other[0] - (one[1] - one[0]))[0] ?? null;
}

function runs(steps, test) {
  const found = [];
  steps.forEach((step, at) => {
    if (!test(step)) return;
    if (found.length && found.at(-1)[1] === at - 1) found.at(-1)[1] = at;
    else found.push([at, at]);
  });
  return found;
}

const text = (time) => new Date(time).toISOString().replace(/\.\d+Z/, "Z");

// When the sun stands at this longitude for the first time after `from`.
function when(longitude, from) {
  const sun = (time) => {
    const [x, y] = orbit(EARTH, centuries(time));
    return atan2(-y, -x);
  };
  let time = from + (turn(longitude - sun(from)) / 360) * 365.2564 * DAY;
  for (let round = 0; round < 4; round++) time += ((turn(longitude - sun(time) + 180) - 180) / 360) * 365.2564 * DAY;
  return time;
}

export function run(event, ctx) {
  const { place } = ctx.data;
  const now = new Date();
  const noon = (days) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12).getTime();
  const sun = (time) => {
    const t = centuries(time);
    const [x, y] = orbit(EARTH, t);
    return look(equator(turned(atan2(-y, -x), t), 0), time, place)[0];
  };

  // Until the sun rises, tonight is the night that began yesterday.
  const is_early = now.getTime() < noon(0) && sun(now.getTime()) < -0.833;
  const [first, last] = is_early ? [noon(-1), noon(0)] : [noon(0), noon(1)];
  const steps = [];
  for (let time = first; time <= last; time += STEP) {
    const t = centuries(time);
    const earth = orbit(EARTH, t);
    const step = { time, sun: look(equator(turned(atan2(-earth[1], -earth[0]), t), 0), time, place)[0] };
    const [height] = look(equator(...moon(t)), time, place);
    step.moon = height - 0.95 * cos(height);
    if (step.sun < -0.833) {
      for (const name of Object.keys(PLANETS)) {
        const { sky, light } = planet(name, earth, t);
        const [high, way] = look(sky, time, place);
        step[name] = { high, way, dark: step.sun < dusk(light) };
      }
    }
    steps.push(step);
  }

  const night = longest(steps, (step) => step.sun < -0.833);
  const midnight = (first + last) / 2;
  const meteors = showers(midnight, steps, place);
  if (!night) return { view: { evening: text(first), night: null, planets: [], ...meteors } };

  const HOUR = 3600000;
  const [start, end] = [Math.floor(steps[night[0]].time / HOUR) * HOUR, Math.ceil(steps[night[1]].time / HOUR) * HOUR];
  const share = (time) => Math.round(((time - start) / (end - start)) * 1000) / 10;
  const bar = ([from, to]) => [share(Math.max(steps[from].time, start)), share(Math.min(steps[to].time, end))];
  const times = ([from, to]) => ({ from: text(steps[from].time), to: text(steps[to].time), bar: bar([from, to]) });

  const planets = [];
  for (const name of Object.keys(PLANETS)) {
    const span = longest(steps, (step) => step[name] && step[name].dark && step[name].high >= 6);
    if (!span || span[1] - span[0] < 4) continue;
    const ways = [span[0], Math.round((span[0] + span[1]) / 2), span[1]].map((at) => Math.round(steps[at][name].way));
    // Cut by the light of the day, and not by the horizon.
    const is_cut = (at, next) => !steps[next]?.[name]?.dark && steps[at][name].high >= 6;
    planets.push({ name, ...times(span), ways, at_dusk: is_cut(span[0], span[0] - 1), at_dawn: is_cut(span[1], span[1] + 1) });
  }
  planets.sort((one, other) => one.bar[0] - other.bar[0] || one.bar[1] - other.bar[1]);

  const dark = longest(steps, (step) => step.sun < -18);
  const ups = runs(steps, (step) => step.moon > -0.833 && step.time >= steps[night[0]].time && step.time <= steps[night[1]].time);
  const hours = [];
  const gap = end - start > 10 * HOUR ? 4 : end - start > 5 * HOUR ? 2 : 1;
  for (let time = start; time <= end; time += HOUR) if (new Date(time).getHours() % gap === 0) hours.push([text(time), share(time)]);

  return {
    view: {
      evening: text(first),
      night: bar(night),
      dark: dark && times(dark),
      is_endless: night[0] === 0 && night[1] === steps.length - 1,
      hours,
      planets,
      moon: { ...disc(midnight), ups: ups.map(times), at_dusk: ups.some(([from]) => from === night[0]), at_dawn: ups.some(([, to]) => to === night[1]), south: place.latitude < 0 },
      ...meteors,
    },
  };
}

// How much of the moon is lit, and its shadow on a circle of radius 100.
function disc(time) {
  const t = centuries(time);
  const [x, y] = orbit(EARTH, t);
  const angle = turn(moon(t)[0] - turned(atan2(-y, -x), t));
  const width = Math.abs(100 * cos(angle)).toFixed(1);
  const grows = angle < 180;
  const bulges = angle < 90 || angle > 270;
  return {
    lit: Math.round((1 - cos(angle)) * 50),
    shadow: `M0-100A100 100 0 0 ${grows ? 0 : 1} 0 100A${width} 100 0 0 ${grows !== bulges ? 1 : 0} 0-100z`,
  };
}

// The shower whose most falls into the nearest night, or the next one. It has to come well above the horizon here.
function showers(midnight, steps, place) {
  const known = SHOWERS.filter(([, , , declination]) => Math.abs(place.latitude - declination) <= 65)
    .map(([name, longitude, ascension, declination, most]) => ({ name, most, sky: [ascension, declination], peak: when(longitude, midnight - 1.5 * DAY) }))
    .sort((one, other) => one.peak - other.peak);
  const near = known.filter(({ peak }) => Math.abs(peak - midnight) <= 1.5 * DAY).sort((one, other) => other.most - one.most);
  for (const { name, most, sky, peak } of near) {
    const best = steps.filter((step) => step.sun < -12).map(({ time }) => [look(sky, time, place)[0], time]).sort((one, other) => other[0] - one[0])[0];
    if (!best || best[0] < 15) continue;
    const is_peak = Math.abs(peak - midnight) <= DAY / 2;
    const step = steps.find(({ time }) => time === best[1]);
    const is_moonlit = step.moon > 0 && disc(midnight).lit >= 50;
    const count = most * sin(best[0]);
    const even = count < 20 ? 5 : 10;
    return {
      shower: { name, best: text(Math.round(best[1] / 1800000) * 1800000), count: is_peak && !is_moonlit ? Math.round(count / even) * even : null, is_moonlit },
      next: null,
    };
  }
  const next = known.find(({ peak }) => peak > midnight + DAY / 2);
  // The evening of the night with the most.
  return { shower: null, next: next ? { name: next.name, evening: text(next.peak - DAY / 2) } : null };
}
