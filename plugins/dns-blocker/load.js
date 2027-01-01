// The numbers of the last 24 hours from Pi-hole 6 or AdGuard Home, and whether it blocks at all.
const HOUR = 3600 * 1000;

export async function load({ settings }) {
  const { hours, on } = await (settings.service === "adguard" ? adguard : pihole)(settings);
  const sum = (key) => hours.reduce((all, hour) => all + hour[key], 0);
  return {
    total: sum("total"),
    blocked: sum("blocked"),
    on,
    // The hour that has just begun would look like an outage.
    hours: hours.slice(-24, -1),
  };
}

async function pihole({ address, password }) {
  const ask = (path, options) => fetch(new URL(path, address), options);
  const headers = {};
  if (password) {
    const login = await ask("/api/auth", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const { session, error } = await json(login, "Pi-hole 6");
    if ((session?.totp && !session.valid) || /2FA/.test(error?.message)) throw new Error("Pi-hole asks for a second factor: enter an app password");
    if (login.status === 401) throw new Error("Pi-hole refused the password");
    if (!login.ok) throw new Error(error?.message ? `Pi-hole says: ${error.message}` : `Pi-hole answered ${login.status}`);
    // A Pi-hole without a password has no session.
    if (session.sid) headers["X-FTL-SID"] = session.sid;
  }

  const [history, state] = await Promise.allSettled([
    ask("/api/history", { headers }),
    ask("/api/dns/blocking", { headers }),
  ]);
  // Pi-hole has room for only a few sessions, and each would stay for half an hour.
  if (headers["X-FTL-SID"]) await ask("/api/auth", { method: "DELETE", headers }).catch(() => {});

  if (history.status === "rejected") throw history.reason;
  if (history.value.status === 401) throw new Error("Pi-hole wants a password");
  if (!history.value.ok) throw new Error(`Pi-hole answered ${history.value.status}`);

  // Pi-hole counts in steps of ten minutes.
  const hours = lastHours();
  for (const { timestamp, total, blocked } of (await json(history.value, "Pi-hole 6")).history) {
    const back = Math.floor(Date.now() / HOUR) - Math.floor((timestamp * 1000) / HOUR);
    const hour = hours[24 - back];
    if (!hour) continue;
    hour.total += total;
    hour.blocked += blocked;
  }
  const on = state.value?.ok ? (await json(state.value, "Pi-hole 6")).blocking !== "disabled" : true;
  return { hours, on };
}

async function adguard({ address, user, password }) {
  const headers = {};
  if (password) {
    const both = new TextEncoder().encode(`${user.trim()}:${password}`);
    headers.authorization = `Basic ${btoa(String.fromCharCode(...both))}`;
  }
  // One after the other: AdGuard Home locks the door after a few wrong passwords.
  const stats = await fetch(new URL(`/control/stats?recent=${24 * HOUR}`, address), { headers });
  if (stats.status === 401 || stats.status === 403) throw new Error("AdGuard Home refused the name or the password");
  if (stats.status === 429) throw new Error("AdGuard Home has locked the sign-in for some minutes after wrong passwords");
  if (stats.status === 400) throw new Error("AdGuard Home has to keep its statistics for 24 hours or longer");
  if (stats.status === 404) throw new Error("There is no AdGuard Home at this address");
  if (!stats.ok) throw new Error(`AdGuard Home answered ${stats.status}`);
  const answer = await json(stats, "AdGuard Home");
  // Before 0.107.72 it always gives all that it has, and in days if that is more than a week.
  if (answer.time_units !== "hours") throw new Error("AdGuard Home is too old: update it, or let it keep its statistics for 7 days at most");

  // The lists end with this hour.
  const parts = [answer.blocked_filtering, answer.replaced_safebrowsing, answer.replaced_parental];
  const hours = lastHours();
  for (let back = 1; back <= 24; back++) {
    const hour = hours[hours.length - back];
    hour.total = answer.dns_queries.at(-back) ?? 0;
    hour.blocked = parts.reduce((all, part) => all + (part?.at(-back) ?? 0), 0);
  }

  const state = await fetch(new URL("/control/status", address), { headers }).catch(() => null);
  const on = state?.ok ? (await json(state, "AdGuard Home")).protection_enabled !== false : true;
  return { hours: hours.slice(1), on };
}

// This hour and the 24 before it: a day rarely begins at a full hour.
function lastHours() {
  const now = Math.floor(Date.now() / HOUR);
  return Array.from({ length: 25 }, (_, i) => ({
    time: new Date((now - 24 + i) * HOUR).toISOString(), total: 0, blocked: 0,
  }));
}

async function json(answer, name) {
  try {
    return await answer.json();
  } catch {
    throw new Error(`There is no ${name} at this address`);
  }
}
