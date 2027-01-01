const DAY = 24 * 60 * 60 * 1000;

// What was spent comes as { month: its first day, currency, spent, today, week, tokens, days: [spent on each day so far], length: of the month,
// left, limit }, and what is used of a subscription as { windows: [{ minutes, used: percent, ends }] }.
export async function load({ settings: { service, key, address } }) {
  if (service === "claude" || service === "codex") {
    if (!address) throw new Error("enter the address of the file with the limits, see the page of the plugin");
    return { windows: windows(await ask(address, {})) };
  }
  if (!key) throw new Error("this service needs a key");
  // The page may be drawn in another month than the services have, and with numbers from before.
  const { first } = month();
  return { month: new Date(first).toISOString().slice(0, 10), ...await { anthropic, openai, openrouter }[service](key) };
}

// The services begin a day and a month at midnight in UTC.
function month() {
  const now = new Date();
  const first = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const today = Math.floor((now - first) / DAY);
  const length = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
  return { first, today, length, days: Array(today + 1).fill(0) };
}

async function anthropic(key) {
  const { first, today, length, days } = month();
  const time = (number) => `${new Date(number).toISOString().slice(0, 19)}Z`;
  const range = `starting_at=${time(first)}&ending_at=${time(first + days.length * DAY)}&time_bucket_width=1d&limit=100`;
  const url = "https://api.anthropic.com/v1/organizations/analytics";
  const headers = { "x-api-key": key, "anthropic-version": "2026-10-21", "anthropic-beta": "analytics-usage-cost-2026-08-24" };
  const [cost, usage] = await Promise.all([ask(`${url}/cost?${range}`, headers), ask(`${url}/usage?${range}`, headers)]);
  for (const row of cost.data) {
    // In cents.
    days[Math.floor((Date.parse(row.starting_at) - first) / DAY)] += Number(row.cost.amount) / 100;
  }
  return { currency: "USD", spent: sum(days), today: days[today], tokens: sum(usage.data.map((row) => row.usage.total_tokens)), days, length };
}

async function openai(key) {
  const { first, today, length, days } = month();
  const range = `start_time=${first / 1000}&bucket_width=1d&limit=31`;
  const url = "https://api.openai.com/v1/organization";
  const headers = { authorization: `Bearer ${key}` };
  const [cost, usage] = await Promise.all([ask(`${url}/costs?${range}`, headers), ask(`${url}/usage/completions?${range}`, headers)]);
  let currency = "usd";
  for (const { start_time, results } of cost.data) {
    for (const { amount } of results) {
      days[Math.floor((start_time * 1000 - first) / DAY)] += Number(amount.value);
      currency = amount.currency;
    }
  }
  const tokens = sum(usage.data.flatMap(({ results }) => results.map((row) => row.input_tokens + row.output_tokens)));
  return { currency: currency.toUpperCase(), spent: sum(days), today: days[today], tokens, days, length };
}

async function openrouter(key) {
  const headers = { authorization: `Bearer ${key}` };
  const { data } = await ask("https://openrouter.ai/api/v1/key", headers);
  const usage = { currency: "USD", spent: data.usage_monthly, today: data.usage_daily, week: data.usage_weekly };
  if (typeof data.limit === "number") return { ...usage, left: data.limit_remaining, limit: data.limit };
  try {
    // Only some keys may see what the whole account has left.
    const { data: account } = await ask("https://openrouter.ai/api/v1/credits", headers);
    return { ...usage, left: account.total_credits - account.total_usage };
  } catch {
    return usage;
  }
}

// What the programs themselves give out: Claude Code to its status line, Codex to who asks its app server.
function windows({ rate_limits: claude, rateLimits, result }) {
  const codex = rateLimits ?? result?.rateLimits;
  const list = claude
    ? [[claude.five_hour, 5 * 60], [claude.seven_day, 7 * 24 * 60]].map(([window, minutes]) =>
      window && { minutes, used: window.used_percentage, ends: window.resets_at })
    : codex && [[codex.primary, 5 * 60], [codex.secondary, 7 * 24 * 60]].map(([window, minutes]) =>
      window && { minutes: window.windowDurationMins ?? minutes, used: window.usedPercent, ends: window.resetsAt });
  const known = list?.filter((window) => typeof window?.used === "number");
  if (!known?.length) throw new Error("the file has no limits yet: use the program once");
  return known.map(({ minutes, used, ends }) => {
    // The file is from the last time the program ran. What has ended since is empty again.
    const isOver = ends && ends * 1000 <= Date.now();
    return { minutes, used: isOver ? 0 : used, ends: isOver || !ends ? null : new Date(ends * 1000).toISOString() };
  });
}

function sum(numbers) {
  return numbers.reduce((all, number) => all + number, 0);
}

async function ask(url, headers) {
  const answer = await fetch(url, { headers });
  const { host } = new URL(url);
  let content;
  try {
    content = JSON.parse(await answer.text());
  } catch {
    throw new Error(answer.ok ? `${host} sent no JSON` : `${host} answered ${answer.status}`);
  }
  if (answer.ok) return content;
  const why = content.error?.message ?? content.error;
  throw new Error(`${host} answered ${answer.status}${why ? `: ${String(why).slice(0, 300)}` : ""}`);
}
