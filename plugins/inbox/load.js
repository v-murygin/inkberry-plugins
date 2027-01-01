// What others have sent to a topic of ntfy, as far as its server still keeps it. It only reads.
export async function load({ settings }) {
  // Some type the whole address of the topic.
  const topic = settings.topic.trim().replace(/\/+$/, "").split("/").at(-1);
  if (!/^[\w-]{1,64}$/.test(topic)) throw new Error("Enter the name of a topic: letters, digits, - and _");
  const server = settings.server || "https://ntfy.sh";
  const headers = settings.token ? { authorization: `Bearer ${settings.token.trim()}` } : {};
  const answer = await fetch(new URL(`/${topic}/json?poll=1&since=${settings.stay}`, server), { headers });
  if (answer.status === 401) throw new Error("ntfy refused the access token");
  if (answer.status === 403) throw new Error("This topic is protected: it needs an access token that may read it");
  if (answer.status === 429) throw new Error("ntfy has had too many questions from this home today");
  if (!answer.ok) throw new Error(`ntfy answered ${answer.status}`);

  // One JSON object in a line, the oldest first.
  const kept = new Map();
  for (const line of (await answer.text()).split("\n").filter(Boolean)) {
    const sent = read(line);
    if (!sent) throw new Error("There is no ntfy at this address");
    if (!/^message/.test(sent.event)) continue;
    const rows = table(sent.message);
    // A later one takes the place of the same, and so do the newest values under the same title.
    const key = sent.sequence_id || (rows ? `values of ${sent.title ?? ""}` : sent.id);
    kept.delete(key);
    if (sent.event !== "message") continue;
    const head = { title: short(sent.title, 120), time: new Date(sent.time * 1000).toISOString() };
    kept.set(key, rows ? { ...head, rows } : { ...head, text: short(sent.message, 600), urgent: sent.priority >= 4 });
  }
  const all = [...kept.values()].reverse();
  return {
    messages: all.filter(({ rows }) => !rows).slice(0, 8),
    tables: all.filter(({ rows }) => rows).slice(0, 4),
  };
}

function read(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// `{"Steps": 8432, "Move": "412/600 kcal"}` as names and values, or null for any other text.
function table(text = "") {
  const its = text.trim().startsWith("{") ? read(text) : null;
  if (!its) return null;
  const rows = Object.entries(its)
    .filter(([, value]) => ["string", "number", "boolean"].includes(typeof value))
    .slice(0, 10)
    .map(([name, value]) => ({ name: short(name, 60), value: typeof value === "string" ? short(value, 60) : value, share: share(value) }));
  return rows.length ? rows : null;
}

// How much of a goal is reached, in percent: 69 for "412/600 kcal".
function share(value) {
  const [, done, goal] = /^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/.exec(value) ?? [];
  return Number(goal) ? Math.min(100, Math.round((done / goal) * 100)) : null;
}

function short(text = "", most) {
  const plain = text.replace(/\s+/g, " ").trim();
  return plain.length > most ? `${plain.slice(0, most).trim()}…` : plain;
}
