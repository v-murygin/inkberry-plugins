// Where the moon stands, from the series of Jean Meeus, "Astronomical Algorithms", chapters 25 and 47.
// Without the small terms the times of the phases are right to a few minutes.
const DAY = 86400000;
const sin = (degrees) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees) => Math.cos((degrees * Math.PI) / 180);
const turn = (degrees) => ((degrees % 360) + 360) % 360;

// How often D, M, N and F go into the angle, and the size of the term in degrees.
const TERMS = [
  [0, 0, 1, 0, 6.288774], [2, 0, -1, 0, 1.274027], [2, 0, 0, 0, 0.658314], [0, 0, 2, 0, 0.213618],
  [0, 1, 0, 0, -0.185116], [0, 0, 0, 2, -0.114332], [2, 0, -2, 0, 0.058793], [2, -1, -1, 0, 0.057066],
  [2, 0, 1, 0, 0.053322], [2, -1, 0, 0, 0.045758], [0, 1, -1, 0, -0.040923], [1, 0, 0, 0, -0.03472],
  [0, 1, 1, 0, -0.030383], [2, 0, 0, -2, 0.015327], [0, 0, 1, 2, -0.012528], [0, 0, 1, -2, 0.01098],
  [4, 0, -1, 0, 0.010675], [0, 0, 3, 0, 0.010034], [4, 0, -2, 0, 0.008548], [2, 1, -1, 0, -0.007888],
  [2, 1, 0, 0, -0.006766], [1, 0, -1, 0, -0.005163], [1, 1, 0, 0, 0.004987], [2, -1, 1, 0, 0.004036],
];

// The angle from the sun to the moon: 0 is new, 90 the first quarter, 180 full, 270 the last quarter.
function angle(time) {
  // Centuries since noon of 1 January 2000. The clocks are 69 seconds behind the even time of the sky.
  const t = ((time + 69000) / DAY - 10957.5) / 36525;
  const D = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t;
  const M = 357.5291092 + 35999.0502909 * t - 0.0001536 * t * t;
  const N = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t;
  const F = 93.272095 + 483202.0175233 * t - 0.0036539 * t * t;
  const moon = TERMS.reduce((sum, [d, m, n, f, size]) => sum + size * sin(d * D + m * M + n * N + f * F), 0);
  const sun = (1.914602 - 0.004817 * t) * sin(M) + 0.019993 * sin(2 * M) + 0.000289 * sin(3 * M) - 0.00569;
  return turn(D + moon - sun);
}

// When the angle is `wanted` for the first time after `from`.
function next(wanted, from) {
  const speed = 360 / 29.530589 / DAY;
  let time = from + turn(wanted - angle(from)) / speed;
  for (let i = 0; i < 6; i++) time += (turn(wanted - angle(time) + 180) - 180) / speed;
  return new Date(time).toISOString();
}

const DAYS = ["new", "first_quarter", "full", "last_quarter"];
const BETWEEN = ["waxing_crescent", "waxing_gibbous", "waning_gibbous", "waning_crescent"];

export function run(event, ctx) {
  const now = new Date();
  const at = (days, hour) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour).getTime();
  const [morning, evening, night] = [at(0, 0), at(0, 21), at(1, 0)];

  // The four phases are moments. The day on which one falls has its name.
  const [before, after] = [morning, night].map((time) => Math.floor(angle(time) / 90));
  const shown = angle(evening);
  const grows = shown < 180;

  // The shadow on a circle of radius 100: one half of its edge, and back along half an ellipse.
  const width = Math.abs(100 * cos(shown)).toFixed(2);
  const bulges = shown < 90 || shown > 270;
  const shadow = `M0-100A100 100 0 0 ${grows ? 0 : 1} 0 100A${width} 100 0 0 ${grows !== bulges ? 1 : 0} 0-100z`;

  return {
    view: {
      phase: before === after ? BETWEEN[before] : DAYS[after],
      lit: Math.round((1 - cos(shown)) * 50),
      shadow,
      south: ctx.data.place.latitude < 0,
      full: next(180, night),
      new: next(0, night),
    },
  };
}
