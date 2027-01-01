// What a printer with Klipper is doing, from Moonraker, and what the slicer knew about the file.
const OBJECTS = "webhooks&print_stats&virtual_sdcard&extruder=temperature,target&heater_bed=temperature,target";
const ROUND = 5 * 60 * 1000;
const HOT = 50;

export async function load({ settings }) {
  const headers = settings.key ? { "X-Api-Key": settings.key } : {};
  const ask = (path) => fetch(new URL(path, settings.address), { headers });

  // A printer is switched off most of the time, often together with its computer.
  const answer = await ask(`/printer/objects/query?${OBJECTS}`).catch(() => null);
  if (!answer || [502, 503, 504].includes(answer.status)) return { state: "off" };
  if (answer.status === 401 || answer.status === 403) throw new Error("Moonraker wants an API key, or the one entered is wrong");
  if (answer.status === 404) throw new Error("There is no Moonraker at this address");
  if (!answer.ok) throw new Error(`Moonraker answered ${answer.status}`);
  const status = (await answer.json().catch(() => null))?.result?.status;
  if (!status) throw new Error("There is no Moonraker at this address");

  const { webhooks, print_stats: print, virtual_sdcard: card, extruder, heater_bed: bed } = status;
  if (webhooks?.state === "startup") return { state: "off" };
  if (webhooks?.state !== "ready" || !print) {
    return { state: "halted", message: firstLine(webhooks?.state_message) };
  }

  const its = {
    state: print.state,
    name: print.filename ? print.filename.split("/").pop().replace(/\.(gcode|gco|g)$/i, "").replaceAll("_", " ") : null,
  };
  if (print.state !== "printing" && print.state !== "paused") {
    return {
      ...its,
      message: print.state === "error" ? firstLine(print.message) : null,
      minutes: Math.round((print.total_duration ?? 0) / 60),
      hot: [extruder, bed].some((heater) => heater?.temperature >= HOT),
    };
  }

  const known = await ask(`/server/files/metadata?filename=${encodeURIComponent(print.filename)}`).catch(() => null);
  const file = known?.ok ? (await known.json()).result ?? {} : {};
  const done = share(card, file);
  return {
    ...its,
    percent: Math.floor(done * 100),
    ready: print.state === "printing" ? ready(done, print.print_duration, file.estimated_time) : null,
    nozzle: heat(extruder),
    bed: heat(bed),
    layer: print.info?.current_layer ?? null,
    layers: print.info?.total_layer ?? file.layer_count ?? null,
  };
}

// The pictures that a slicer puts before the first command are no part of the print.
function share(card, { gcode_start_byte: start, gcode_end_byte: end }) {
  const done = end > start ? (card.file_position - start) / (end - start) : card?.progress;
  return Math.min(Math.max(done || 0, 0), 1);
}

// The slicer's time counts for what is still to print, the time that has passed for what is done.
function ready(done, passed, estimate) {
  if (!estimate && done < 0.02) return null;
  const whole = estimate ? passed + (1 - done) * estimate : passed / done;
  return new Date(Math.ceil((Date.now() + (1 - done) * whole * 1000) / ROUND) * ROUND).toISOString();
}

function heat(heater) {
  return heater ? { now: Math.round(heater.temperature), target: Math.round(heater.target) } : null;
}

function firstLine(text) {
  return text?.trim().split("\n")[0].slice(0, 200) || null;
}
