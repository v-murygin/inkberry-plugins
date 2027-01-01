// A picture costs money, and nothing is kept here between two runs, not even after an error or a loss of power. So the
// service itself is the memory: OpenAI and Gemini list what was ordered, Pollinations still has what it has drawn.
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const MADE_FOR = "inkberry ai-image";
// Of the list of orders, so that two looks at it and an order stay below the 20 requests that are allowed.
const MOST_PAGES = 7;

const STYLES = {
  poster: "Style: a flat screen print poster with large shapes and few strong, pure colours.",
  papercut: "Style: layers of cut paper with large shapes and few strong, pure colours.",
  woodcut: "Style: a woodcut with bold black lines on white and one or two strong colours.",
  watercolour: "Style: a luminous watercolour on white paper with clear contrasts.",
  photo: "Style: a photograph with clear light and strong contrast.",
};

export async function load({ settings, panel }) {
  const service = SERVICES[settings.service];
  const ideas = settings.words.split(";").map((idea) => idea.trim()).filter(Boolean);
  if (!ideas.length) throw new Error("write in the settings what the picture shall show");
  const model = settings.model.trim() || service.model;
  const today = new Date();
  const number = Math.floor(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / DAY);
  const job = {
    key: settings.key,
    account: settings.account.trim(),
    model,
    shape: panel.width / panel.height,
    most: Number(settings.most),
    number,
    day: new Date(number * DAY).toISOString().slice(0, 10),
    // Tells the pictures of these settings from others with the same key.
    mark: hash([ideas, settings.style, model, panel.width, panel.height].join()),
    // The ideas take turns, from day to day and from picture to picture.
    prompt: (nth) => [`${ideas[(number + nth) % ideas.length]}.`, STYLES[settings.style], "Fill the whole picture, without a frame."]
      .slice(0, settings.style === "words" ? 1 : 3).filter(Boolean).join(" "),
  };

  // From the first answer on, no other plugin asks until this one has ended. So a second copy that began at the same
  // moment sees the order of the first one only if it looks again.
  if (service.hasList) await service.made(job);
  // The newest first: { day, mark, state: "waits", "done", "failed" or "elsewhere", begun, ended }.
  const made = await service.made(job);
  const mine = made.filter(({ mark }) => mark === job.mark);
  const [last] = mine;
  if (last?.state === "waits") throw new Error(`${service.name} is drawing, the picture comes in some minutes`);
  // What has failed would fail again with the same words.
  if (last?.state === "failed" && last.day === job.day) {
    throw new Error(`${service.name} made no picture today: ${await service.reason(job, last)}`);
  }

  // After an order the program asks again, each time after about twice the time. So this one was ordered and not seen yet.
  const isNew = last && Date.now() - last.ended < Math.min(last.ended - last.begun + 2 * MINUTE, 31 * MINUTE);
  const count = made.filter(({ day, state }) => day === job.day && state !== "failed").length;
  if (!isNew && count < job.most) {
    const picture = await service.order(job, count, made);
    if (!picture) throw new Error(`${service.name} has begun to draw, the picture comes in some minutes`);
    return { picture };
  }
  const shown = last ? mine.find(({ state }) => state === "done") : made.find(({ state }) => state === "done");
  if (!shown) throw new Error(`all pictures of today are made: the next one comes tomorrow, or allow more a day`);
  return { picture: await service.picture(job, shown) };
}

// Both work through orders in a batch: half the price, no wait that ends too early, and a list of them.
const openai = {
  name: "OpenAI",
  model: "gpt-image-2.6-flare",
  hasList: true,
  ask: (job, path, options) => ask("OpenAI", `https://api.openai.com/v1${path}`, { authorization: `Bearer ${job.key}` }, options),

  async made(job) {
    const all = [];
    for (let page = 0, after = ""; after !== null; page++) {
      if (page === MOST_PAGES) throw new Error(tooMany(this.name));
      const { data, has_more } = await (await this.ask(job, `/batches?limit=100${after}`)).json();
      all.push(...data);
      // The newest come first. Those of today are all there once the last one is older than any time zone.
      const last = data.at(-1);
      const is_enough = !has_more || (data[0].created_at > last.created_at && last.created_at * 1000 < Date.now() - 2 * DAY);
      after = is_enough ? null : `&after=${last.id}`;
    }
    return all.filter(({ metadata }) => metadata?.made_for === MADE_FOR).map((batch) => ({
      day: batch.metadata.day,
      mark: batch.metadata.mark,
      // What is drawn costs money, also if somebody has cancelled the order since.
      state: ["validating", "in_progress", "finalizing", "cancelling"].includes(batch.status) ? "waits"
        : batch.request_counts?.completed ? "done" : "failed",
      begun: batch.created_at * 1000,
      ended: batch.completed_at * 1000,
      batch,
    })).sort(newestFirst);
  },

  async order(job, nth) {
    const line = JSON.stringify({
      custom_id: "picture",
      method: "POST",
      url: "/v1/images/generations",
      // As a JPEG of about one megapixel it fits into the 1 MiB that an answer may have.
      body: { model: job.model, prompt: job.prompt(nth), size: size(job.shape).join("x"), quality: "medium", output_format: "jpeg", output_compression: 70 },
    });
    const border = "inkberry-border";
    const field = (name, value, more = "") => `--${border}\r\nContent-Disposition: form-data; name="${name}"${more}\r\n\r\n${value}\r\n`;
    const file = await (await this.ask(job, "/files", {
      method: "POST",
      headers: { "content-type": `multipart/form-data; boundary=${border}` },
      body: `${field("purpose", "batch")}${field("file", line, '; filename="picture.jsonl"')}--${border}--\r\n`,
    })).json();
    await this.ask(job, "/batches", post({
      input_file_id: file.id,
      endpoint: "/v1/images/generations",
      completion_window: "24h",
      metadata: { made_for: MADE_FOR, day: job.day, mark: job.mark },
    }));
  },

  async picture(job, { batch }) {
    return inline((await this.result(job, batch.output_file_id)).data[0].b64_json);
  },

  async reason(job, { batch }) {
    if (!batch.error_file_id) return batch.errors?.data?.[0]?.message ?? `the order has ${batch.status}`;
    return (await this.result(job, batch.error_file_id)).error?.message ?? "no reason given";
  },

  async result(job, file) {
    const [line] = (await (await this.ask(job, `/files/${file}/content`)).text()).split("\n");
    const { response, error } = JSON.parse(line);
    return response?.body ?? { error };
  },
};

const RATIOS = {
  TWENTY_ONE_BY_NINE: 21 / 9,
  SIXTEEN_BY_NINE: 16 / 9,
  THREE_BY_TWO: 3 / 2,
  FOUR_BY_THREE: 4 / 3,
  ONE_BY_ONE: 1,
  THREE_BY_FOUR: 3 / 4,
  TWO_BY_THREE: 2 / 3,
  NINE_BY_SIXTEEN: 9 / 16,
};

const gemini = {
  name: "Gemini",
  model: "gemini-nano-banana-3",
  hasList: true,
  ask: (job, path, options) => ask("Gemini", `https://generativelanguage.googleapis.com/v1beta/${path}`, { "x-goog-api-key": job.key }, options),

  async made(job) {
    // Without `fields` the list would have all pictures in it.
    const fields = "nextPageToken,operations(name,error,metadata(displayName,state,createTime,endTime))";
    const all = [];
    for (let page = 0, token = ""; token !== undefined; page++) {
      if (page === MOST_PAGES) throw new Error(tooMany(this.name));
      const query = `pageSize=100&fields=${fields}${token && `&pageToken=${encodeURIComponent(token)}`}`;
      const { operations = [], nextPageToken } = await (await this.ask(job, `batches?${query}`)).json();
      all.push(...operations);
      token = nextPageToken || undefined;
    }
    return all.filter(({ metadata }) => metadata?.displayName?.startsWith(MADE_FOR)).map(({ name, error, metadata }) => {
      const [day, mark] = metadata.displayName.slice(MADE_FOR.length + 1).split(" ");
      const state = /PENDING|RUNNING/.test(metadata.state) ? "waits" : /SUCCEEDED/.test(metadata.state) ? "done" : "failed";
      return { day, mark, state, begun: Date.parse(metadata.createTime), ended: Date.parse(metadata.endTime), name, error };
    }).sort(newestFirst);
  },

  async order(job, nth, made) {
    const distance = ([, ratio]) => Math.abs(Math.log(ratio / job.shape));
    const [[ratio]] = Object.entries(RATIOS).sort((a, b) => distance(a) - distance(b));
    const image = {
      mimeType: "IMAGE_JPEG",
      // Written into the answer it could be more than the 1 MiB that an answer may have.
      delivery: "URI",
      aspectRatio: `ASPECT_RATIO_${ratio}`,
      imageSize: "IMAGE_SIZE_ONE_K",
    };
    const request = {
      contents: [{ parts: [{ text: job.prompt(nth) }] }],
      generationConfig: { responseModalities: ["IMAGE"], responseFormat: { image } },
    };
    await this.ask(job, `models/${encodeURIComponent(job.model)}:batchGenerateContent`, post({
      batch: {
        displayName: `${MADE_FOR} ${job.day} ${job.mark}`,
        inputConfig: { requests: { requests: [{ request, metadata: { key: "picture" } }] } },
      },
    }));
    // Google does not say when it forgets an order. So its own old ones go, or the list would be too long one day.
    const old = made.filter(({ begun }) => begun < Date.now() - 4 * DAY).slice(-5);
    await Promise.allSettled(old.map(({ name }) => this.ask(job, name, { method: "DELETE" })));
  },

  async picture(job, { name }) {
    const { response } = await (await this.ask(job, name)).json();
    const all = response?.inlinedResponses?.inlinedResponses ?? response?.inlinedResponses;
    const candidate = all?.[0]?.response?.candidates?.[0];
    const part = candidate?.content?.parts?.find(({ fileData, inlineData }) => fileData || inlineData);
    if (part?.inlineData) return inline(part.inlineData.data, part.inlineData.mimeType);
    const file = part?.fileData.fileUri.match(/files\/[\w-]+/)?.[0];
    if (!file) throw new Error(`Gemini made no picture: ${all?.[0]?.error?.message ?? candidate?.finishReason ?? "no reason given"}`);
    return (await ask("Gemini", `https://generativelanguage.googleapis.com/download/v1beta/${file}:download?alt=media`, { "x-goog-api-key": job.key })).picture();
  },

  reason: (job, { error }) => error?.message ?? "no reason given",
};

// The same address always gives the same picture, and what is drawn already comes without a key. So the day and the
// number of the picture stand in the address, and a second question for it costs nothing. What was drawn from other
// words has another address: the list of what this key has used counts it.
const pollinations = {
  name: "Pollinations",
  model: "tongyi-mai/z-image-turbo",

  address(job, nth) {
    const [width, height] = size(job.shape);
    const query = new URLSearchParams({ model: job.model, width, height, seed: job.number * 10 + nth });
    return `https://gen.pollinations.ai/image/${encodeURIComponent(job.prompt(nth))}?${query}`;
  },

  async made(job) {
    const answers = await Promise.all(Array.from({ length: job.most }, (_, nth) => fetch(this.address(job, nth))));
    const mine = answers.filter(({ ok }) => ok).map((answer) => {
      const time = Date.parse(answer.headers.get("x-media-stored-at")) || 0;
      return { day: job.day, mark: job.mark, state: "done", begun: time, ended: time, answer };
    }).reverse();
    const key = { authorization: `Bearer ${job.key}` };
    const { usage } = await (await ask("Pollinations", "https://gen.pollinations.ai/account/key/usage?days=2&limit=1000", key)).json();
    const paid = usage.filter(({ type, cost_usd, timestamp }) => type === "generate.image" && cost_usd > 0
      && new Date(`${timestamp.replace(" ", "T")}Z`).toDateString() === new Date().toDateString()).length;
    const others = Array.from({ length: Math.max(0, paid - mine.length) }, () => ({ day: job.day, state: "elsewhere" }));
    return [...mine, ...others];
  },

  async order(job, nth) {
    return (await ask("Pollinations", this.address(job, nth), { authorization: `Bearer ${job.key}` })).picture();
  },

  picture: (job, { answer }) => answer.picture(),
};

// Free, and it remembers nothing: the day makes the picture, so there is one a day however often it is asked.
const cloudflare = {
  name: "Cloudflare",
  model: "@cf/black-forest-labs/flux-1-schnell",
  made: () => [],

  async order(job) {
    // It counts nothing, so only what is free may be drawn however often somebody presses.
    if (job.model !== this.model) throw new Error("with Cloudflare leave the name of another model empty: others could cost money at each press");
    if (!/^[\da-f]{32}$/i.test(job.account)) throw new Error("Cloudflare also needs the account ID, 32 letters and digits");
    const url = `https://api.cloudflare.com/client/v4/accounts/${job.account}/ai/run/${job.model}`;
    const answer = await ask("Cloudflare", url, { authorization: `Bearer ${job.key}` }, post({ prompt: job.prompt(0), seed: job.number }));
    return inline((await answer.json()).result.image);
  },
};

const SERVICES = { openai, gemini, pollinations, cloudflare };

const newestFirst = (a, b) => b.begun - a.begun;
const tooMany = (name) => `${name} has so many orders of this key that those of today cannot be counted: make a key in a project of its own`;

async function ask(name, url, key, { headers, ...options } = {}) {
  const answer = await fetch(url, { ...options, headers: { ...headers, ...key } });
  if (answer.ok) return answer;
  let why;
  try {
    const { error, errors } = await answer.json();
    why = error?.message ?? errors?.[0]?.message;
  } catch {
    // No JSON, so no reason.
  }
  throw new Error(`${name} answered ${answer.status}${why ? `: ${why.slice(0, 300)}` : ""}`);
}

function post(value) {
  return { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(value) };
}

// About one megapixel in the shape of the panel. OpenAI wants steps of 16.
function size(shape) {
  const step = (length) => Math.round(length / 16) * 16;
  return [step(1000 * Math.sqrt(shape)), step(1000 / Math.sqrt(shape))];
}

// The first letters of a PNG in Base64 are always these.
function inline(data, type = data.startsWith("iVBOR") ? "image/png" : "image/jpeg") {
  return `data:${type};base64,${data}`;
}

function hash(text) {
  let sum = 2166136261;
  for (const letter of text) sum = Math.imul(sum ^ letter.codePointAt(0), 16777619) >>> 0;
  return sum.toString(36);
}
