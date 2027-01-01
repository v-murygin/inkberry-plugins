const LONGEST = 600;

const KINDS = {
  question: "Write one question that a family or friends like to talk about at the table. At most 20 words, and only the question.",
  thought: "Write one thought for the day, calm and concrete, without advice from a calendar. At most 35 words.",
  poem: "Write a poem of four to eight short lines. Each line has at most seven words. No title.",
  joke: "Write one short, friendly joke that everybody at a table understands. At most 40 words.",
  fact: "Tell one surprising fact of which you are sure. At most 35 words.",
};

// Asked for the same every day, a model writes nearly the same every day.
const SUBJECTS = ["water", "home", "a journey", "light", "animals", "food", "childhood", "the sea", "trees", "music", "friends",
  "the night", "the future", "small things", "the wind", "work with one's hands", "courage", "birds", "the kitchen", "time",
  "neighbours", "the moon", "games", "books", "the body", "mountains", "gardens", "inventions", "letters", "silence"];

export async function load({ settings, panel }) {
  const { service, key, what } = settings;
  const model = settings.model.trim();
  const now = new Date();
  const own = settings.words.trim();
  if (what === "own" && !own) throw new Error("write in the settings what you want to read");
  if (service !== "other" && !key) throw new Error("this service needs an API key");

  const rules = [
    "Your answer is shown on a small screen on a wall. Give only the text itself: no introduction, no comment, no Markdown, no emoji.",
    what === "own" ? "Keep it below 60 words if nothing else is asked for. Answer in the language of the request."
      : `Write in the language with the code "${panel.language}".`,
    `Today is ${now.toDateString()}.`,
  ].join(" ");
  const request = what === "own" ? own : `${KINDS[what]} Let it have to do with: ${SUBJECTS[Math.floor(now / 1000) % SUBJECTS.length]}.`;

  // A model that somebody has typed may not know how to think less.
  const effort = model ? undefined : "low";
  const chat = { messages: [{ role: "system", content: rules }, { role: "user", content: request }] };
  let text;
  if (service === "anthropic") {
    const { content } = await ask("https://api.anthropic.com/v1/messages", { "x-api-key": key, "anthropic-version": "2023-06-01" }, {
      model: model || "claude-haiku-5-5",
      max_tokens: 2000,
      output_config: effort && { effort },
      system: rules,
      messages: [{ role: "user", content: request }],
    });
    text = content.filter(({ type }) => type === "text").map((part) => part.text).join("");
  } else if (service === "openai") {
    text = written(await ask("https://api.openai.com/v1/chat/completions", { authorization: `Bearer ${key}` },
      { model: model || "gpt-6-luna", reasoning_effort: effort, max_completion_tokens: 2000, ...chat }));
  } else if (service === "gemini") {
    text = written(await ask("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", { authorization: `Bearer ${key}` },
      { model: model || "gemini-3.5-flash-lite", reasoning_effort: effort, max_tokens: 2000, ...chat }));
  } else {
    if (!settings.address) throw new Error("enter the address of your service, such as http://192.168.1.20:11434");
    if (!model) throw new Error("write the name of the model that your service has");
    const base = settings.address.replace(/\/+$/, "").replace(/\/chat\/completions$/, "");
    const url = `${new URL(base).pathname === "/" ? `${base}/v1` : base}/chat/completions`;
    text = written(await ask(url, key ? { authorization: `Bearer ${key}` } : {}, { model, max_tokens: 2000, ...chat }));
  }

  text = tidy(text);
  if (!text) throw new Error("the service sent no text: try another model");
  return { text };
}

function written({ choices }) {
  return choices?.[0]?.message?.content ?? "";
}

// What small models add though they were told not to: thoughts, Markdown, quotation marks around it all.
function tidy(text) {
  const lines = text.replace(/<think>[^]*?(<\/think>|$)/g, "").split("\n")
    .map((line) => line.replace(/^\s*(#+|>)\s*/, "").replace(/\*\*|__/g, "").trim()).filter(Boolean);
  const all = lines.join("\n").replace(/^["“„«]([^"“”„«»]*)["”“»]$/, "$1").trim();
  if (all.length <= LONGEST) return all;
  return `${all.slice(0, LONGEST).replace(/\s+\S*$/, "")} …`;
}

async function ask(url, key, body) {
  const answer = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...key },
    body: JSON.stringify(body),
  });
  if (answer.ok) return answer.json();
  let why;
  try {
    // Gemini puts the error into a list.
    const { error } = [await answer.json()].flat()[0];
    why = error?.message ?? error;
  } catch {
    // No JSON, so no reason.
  }
  throw new Error(`${new URL(url).host} answered ${answer.status}${why ? `: ${String(why).slice(0, 300)}` : ""}`);
}
