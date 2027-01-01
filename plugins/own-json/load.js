// Values out of a JSON of the user's own. A line of the settings is "name = path unit", like "Kitchen = rooms.0.temperature °C".
export async function load({ settings }) {
  const { address, key, header } = settings;
  const answer = await fetch(address, { headers: key ? { [header.trim() || "Authorization"]: key } : {} });
  if (answer.status === 401 || answer.status === 403) throw new Error(key ? "the address refused the key" : "the address wants a key");
  if (!answer.ok) throw new Error(`the address answered ${answer.status}`);
  let all;
  try {
    all = JSON.parse((await answer.text()).replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("there is no JSON at this address");
  }

  const lines = [1, 2, 3, 4, 5, 6].map((n) => settings[`line${n}`].trim()).filter(Boolean).map(parse);
  // Without lines it shows what there is, so that one sees the paths.
  if (!lines.length) {
    const found = leaves(all).slice(0, 6);
    if (!found.length) throw new Error("the JSON has no values");
    return { is_guess: true, values: found.map(([path, value]) => ({ name: path, unit: "", ...read(value) })) };
  }
  const values = lines.map(({ name, path, unit }) => {
    const value = find(all, path);
    return { name, unit, path, ...(value === undefined ? { missing: true } : read(value)) };
  });
  if (values.every((its) => its.missing)) {
    const some = leaves(all).map(([path]) => path).join(", ");
    throw new Error(`not found: ${values.map((its) => its.path).join(", ")}. There is: ${some || "nothing"}`);
  }
  return { is_guess: false, values };
}

// A part of a path with spaces or points stands in quotes, which phones like to make round.
function parse(line) {
  const text = line.replace(/[“”„«»]/g, '"');
  const at = text.indexOf("=");
  const [, path, unit] = /^((?:"[^"]*"|\S)*)\s*(.*)$/.exec(text.slice(at + 1).trim());
  const parts = split(path);
  return { name: (at > 0 && text.slice(0, at).trim()) || (parts.at(-1) ?? path), path, unit };
}

// a.b.0, a.b[0] and $.a.b
const split = (path) =>
  [...path.replace(/^\$\.?/, "").matchAll(/"([^"]*)"|[^.[\]"]+/g)].map((part) => part[1] ?? part[0]);

function find(all, path) {
  let here = all;
  for (const part of split(path)) {
    if (here === null || typeof here !== "object") return undefined;
    // Phones begin a word with a capital letter.
    const name = Object.hasOwn(here, part) ? part : Object.keys(here).find((its) => its.toLowerCase() === part.toLowerCase());
    if (name === undefined) return undefined;
    here = here[name];
  }
  return here !== null && typeof here === "object" && !Array.isArray(here) ? undefined : here;
}

function leaves(here, path = "", found = []) {
  if (found.length >= 20) return found;
  if (here === null || typeof here !== "object") found.push([path || "$", here]);
  else for (const [name, its] of Object.entries(here)) {
    const part = /[\s.[\]"=]/.test(name) ? `"${name}"` : name;
    leaves(its, path ? `${path}.${part}` : part, found);
  }
  return found;
}

// One of `value`, with `places` if it is a number, `time`, `day` and `yes`.
function read(value) {
  if (value === null || value === "") return { value: null };
  if (typeof value === "boolean") return { yes: value };
  // A short list of words is shown, of any other only how long it is.
  if (Array.isArray(value)) {
    const is_short = value.length && value.length <= 5 && value.every((its) => typeof its === "string" || typeof its === "number");
    return is_short ? { value: value.join(", ") } : { value: value.length, places: 0 };
  }
  const text = String(value).trim();
  if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(text)) {
    const number = Number(text);
    const size = Math.abs(number);
    // 18.5, 1.25 and 0.0012
    const most = size >= 10 ? 1 : size >= 0.1 || !size ? 2 : Math.min(6, 1 - Math.floor(Math.log10(size)));
    return { value: number, places: Math.min(most, text.split(".")[1]?.length ?? 0) };
  }
  if (typeof value === "number") return { value, places: 0 };
  // What only looks like a time or a day, such as 0000-00-00, stays a text.
  const moment = new Date(text.replace(/([+-]\d\d)(\d\d)$/, "$1:$2"));
  const iso = Number.isNaN(moment.getTime()) ? "" : moment.toISOString();
  if (iso && /^\d{4}-\d\d-\d\dT\d\d:\d\d.*(Z|[+-]\d\d:?\d\d)$/.test(text)) return { time: iso };
  if (/^\d{4}-\d\d-\d\d$/.test(text) && iso.startsWith(text)) return { day: text };
  return { value: text.slice(0, 200) };
}
