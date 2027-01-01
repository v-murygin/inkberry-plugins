// Asks Home Assistant for the states of some entities, all at the same time.
export async function load({ settings }) {
  const names = settings.entities.split(/[\s,]+/).filter(Boolean).slice(0, 8);
  const states = await Promise.all(names.map((name) => ask(settings, name)));
  return { states };
}

async function ask({ address, token }, name) {
  const answer = await fetch(new URL(`/api/states/${name}`, address), {
    headers: { authorization: `Bearer ${token}` },
  });
  if (answer.status === 404) return { name, value: null };
  if (!answer.ok) throw new Error(`Home Assistant answered ${answer.status}`);
  const { state, attributes } = await answer.json();
  return { name: attributes.friendly_name?.trim() || name, ...read(name, state, attributes) };
}

// A sensor with two states says "on" and "off", and its class what that means.
const PAIRS = [
  [["door", "garage_door", "opening", "window"], "open", "closed"],
  [["carbon_monoxide", "gas", "motion", "moving", "occupancy", "smoke", "sound", "tamper", "vibration"], "detected", "clear"],
  [["battery"], "low", "ok"],
  [["battery_charging"], "charging", "off"],
  [["problem", "safety"], "problem", "ok"],
  [["connectivity"], "connected", "disconnected"],
  [["lock"], "unlocked", "locked"],
  [["moisture"], "wet", "dry"],
  [["presence"], "home", "away"],
];

// The states with a text in locales/, and the name of that text where it is another one.
const WORDS = {
  on: "on", off: "off", True: "on", False: "off",
  ok: "ok", no_error: "ok", none: "clear", low: "low", charging: "charging",
  open: "open", closed: "closed", opening: "opening", closing: "closing",
  locked: "locked", unlocked: "unlocked", jammed: "problem",
  home: "home", not_home: "away",
  cleaning: "cleaning", returning: "returning", docked: "docked", error: "problem",
  playing: "playing", paused: "paused", idle: "idle", standby: "idle",
  heat: "heating", cool: "cooling", heat_cool: "auto", auto: "auto", dry: "drying", fan_only: "fan",
  disarmed: "disarmed", armed_home: "armed", armed_away: "armed", armed_night: "armed", triggered: "alarm",
  above_horizon: "up", below_horizon: "down",
};

// One of `value`, with `places` if it is a number, `word`, `time` and `day`.
function read(name, state, { device_class: kind, unit_of_measurement: unit, state_class: counts }) {
  // `unavailable` and `unknown` are no values.
  if (/^un(available|known)$/.test(state)) return { value: null };
  if (/^\d{4}-\d\d-\d\dT.*(Z|[+-]\d\d:\d\d)$/.test(state)) return { time: state };
  if (/^\d{4}-\d\d-\d\d$/.test(state)) return { day: state };
  const pair = name.startsWith("binary_sensor.") && PAIRS.find(([kinds]) => kinds.includes(kind));
  if (pair) return { word: state === "on" ? pair[1] : pair[2] };
  if (Object.hasOwn(WORDS, state)) return { word: WORDS[state] };
  if ((unit || counts) && /^-?\d+(\.\d+)?$/.test(state)) {
    const value = Number(state);
    // A price per kWh needs more places than a temperature.
    const most = Math.abs(value) < 1 ? 2 : 1;
    return { value, places: Math.min(most, state.split(".")[1]?.length ?? 0), unit: unit ?? "" };
  }
  return { value: state.replaceAll("_", " "), unit: unit ?? "" };
}
