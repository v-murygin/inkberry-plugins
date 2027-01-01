// How busy, full and warm a computer is, from Glances 3, 4 or 5 on it. Everything in `parts` is in percent.
export async function load({ settings: { address, password } }) {
  const headers = {};
  if (password) {
    const both = new TextEncoder().encode(`glances:${password}`);
    headers.authorization = `Basic ${btoa(String.fromCharCode(...both))}`;
  }
  const ask = (version, name) => fetch(new URL(`/api/${version}/${name}`, address), { headers });

  // The number in the address is that of the version, and another one gets a 404.
  let version, answer;
  for (version of [4, 5, 3]) {
    answer = await ask(version, "system");
    if (answer.status !== 404) break;
  }
  if (answer.status === 401) throw new Error(password ? "Glances refused the password" : "Glances wants a password");
  if (answer.status === 404) throw new Error("There is no Glances 3 or newer at this address");
  if (!answer.ok) throw new Error(`Glances answered ${answer.status}`);
  const { hostname } = await json(answer);

  const [memory, load, cpu, disks, sensors, uptime] = (await Promise.allSettled(
    ["mem", "load", "cpu", "fs", "sensors", "uptime"].map(async (name) => {
      const its = await ask(version, name);
      return its.ok ? json(its) : null;
    }),
  )).map((its) => its.value ?? null);

  return {
    name: hostname,
    days: days(uptime),
    parts: [
      ...fullest(list(disks)),
      ...part("memory", memory?.percent, 5),
      // The mean of 15 minutes, which Windows does not have.
      ...part("processor", load?.cpucore ? Math.min(1, load.min15 / load.cpucore) * 100 : cpu?.total, 5),
    ],
    heat: hottest(list(sensors)),
  };
}

async function json(answer) {
  try {
    return await answer.json();
  } catch {
    throw new Error("There is no Glances at this address");
  }
}

// Glances 5 puts its lists into `data`.
const list = (its) => (Array.isArray(its) ? its : its?.data ?? []);

// What trembles goes in steps of five, or each change would draw the panel again. They round down, so that
// 90 is not reached too early.
const part = (kind, percent, step = 1) =>
  typeof percent === "number" ? [{ kind, percent: step === 1 ? Math.round(percent) : Math.floor(percent / step) * step }] : [];

// A disk can appear several times, in containers or with volumes that share its room: then it has as much left each time.
function fullest(disks) {
  const found = new Map();
  for (const { mnt_point: path, fs_type: type, size, free, percent } of disks) {
    if (/squashfs|tmpfs|iso9660/.test(type) || size < 2e9) continue;
    const known = found.get(free);
    if (known && (known.percent > percent || (known.percent === percent && known.path.length <= path.length))) continue;
    found.set(free, { path, percent });
  }
  return [...found.values()]
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 2)
    .map(({ path, percent }) => ({ ...part("disk", percent)[0], name: short(path) }));
}

// "backup" for /mnt/backup. In a container it sees the disk only through single files such as /etc/hosts.
function short(path) {
  if (path.startsWith("/etc/")) return "";
  return path.split("/").filter(Boolean).at(-1) ?? path;
}

// The maker of a part can name where it wants to be warned.
function hottest(sensors) {
  const [first] = sensors
    .filter(({ unit, value }) => unit === "C" && value > 0 && value < 150)
    .sort((a, b) => b.value - a.value);
  return first
    ? { value: Math.floor(first.value / 5) * 5, is_high: first.value >= (first.warning > 0 ? first.warning : 85) }
    : null;
}

// Glances 5 gives seconds, older ones a text like "21 days, 4:05:06".
function days(uptime) {
  if (typeof uptime === "string") return Number(/^(\d+) day/.exec(uptime)?.[1] ?? 0);
  return uptime ? Math.floor(uptime.seconds / 86400) : null;
}
