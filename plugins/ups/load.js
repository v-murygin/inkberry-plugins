// How a UPS is doing, from PeaNUT, which has it from Network UPS Tools.
export async function load({ settings }) {
  const name = settings.ups.trim();
  const headers = {};
  if (settings.password) {
    const both = new TextEncoder().encode(`${settings.user.trim()}:${settings.password}`);
    headers.authorization = `Basic ${btoa(String.fromCharCode(...both))}`;
  }
  const path = `/api/v1/devices${name && `/${encodeURIComponent(name)}`}`;
  const answer = await fetch(new URL(path, settings.address), { headers });
  if (answer.status === 401) throw new Error(settings.password ? "PeaNUT refused the name or the password" : "PeaNUT wants a name and a password");
  if (answer.status === 404) throw new Error(name ? "PeaNUT does not know a UPS of this name" : "There is no PeaNUT at this address");
  if (!answer.ok) throw new Error(`PeaNUT answered ${answer.status}: it may not reach its NUT server`);
  const found = await answer.json().catch(() => null);
  const ups = Array.isArray(found) ? found[0] : found;
  if (!ups) throw new Error(found ? "PeaNUT has no UPS yet" : "There is no PeaNUT at this address");

  // Such as "OL CHRG" or "OB DISCHRG LB", or "Device Unreachable" from PeaNUT itself.
  const words = String(ups["ups.status"] ?? "").split(" ");
  const has = (word) => words.includes(word);
  const state = has("OFF") ? "off" : has("OB") ? "battery" : has("OL") || has("BYPASS") ? "mains" : "lost";
  const seconds = number(ups["battery.runtime"]);
  return {
    state,
    charge: whole(number(ups["battery.charge"])),
    load: whole(number(ups["ups.load"])),
    minutes: seconds === null || seconds < 0 ? null : minutes(seconds / 60, state),
    charging: has("CHRG"),
    notes: [["LB", "low"], ["RB", "replace"], ["OVER", "over"], ["BYPASS", "bypass"]].filter(([word]) => has(word)).map(([, note]) => note),
    model: String(ups["ups.model"] ?? ups["device.model"] ?? "").replace(/\s+FW:.*/, "").trim() || null,
  };
}

function number(value) {
  return value === undefined || value === "" || Number.isNaN(Number(value)) ? null : Number(value);
}

function whole(value) {
  return value === null ? null : Math.round(value);
}

// On mains the estimate trembles with the load, and each change would draw the panel again.
function minutes(value, state) {
  return state === "battery" || value < 10 ? Math.floor(value) : Math.round(value / 5) * 5;
}
