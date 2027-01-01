// Asks for the numbers of a channel, then for its last uploads, and then for the numbers of those.
const API = "https://www.googleapis.com/youtube/v3";

export async function load({ settings }) {
  const ask = (path, query) => request(path, query, settings.key.trim());
  const wanted = settings.channel.trim();
  if (!wanted) throw new Error("enter a channel in the settings, such as @YouTube");

  const { items = [] } = await ask("channels", { part: "snippet,statistics,contentDetails", ...which(wanted) });
  const [channel] = items;
  if (!channel) throw new Error(`YouTube knows no channel ${wanted}: enter its name with the @, as on its page`);

  const { statistics, snippet, contentDetails } = channel;
  const uploads = contentDetails?.relatedPlaylists?.uploads;
  return {
    name: snippet.title,
    subscribers: statistics.hiddenSubscriberCount ? null : number(statistics.subscriberCount),
    views: number(statistics.viewCount),
    videos: number(statistics.videoCount),
    // A channel without videos has an empty list, or one that is not found.
    newest: uploads && Number(statistics.videoCount) ? await newest(ask, uploads).catch(() => null) : null,
  };
}

// The name with its @, the address of the channel, its long id, or an old address with /user/.
function which(wanted) {
  const id = /(?:^|\/channel\/)(UC[\w-]{22})(?:$|[/?#])/.exec(wanted);
  if (id) return { id: id[1] };
  const old = /\/user\/([^/?#\s]+)/.exec(wanted);
  if (old) return { forUsername: old[1] };
  const name = /@([^/?#\s]+)/.exec(wanted)?.[1] ?? wanted;
  let plain = name;
  try {
    plain = decodeURIComponent(name);
  } catch {
    // A name with a % of its own.
  }
  return { forHandle: `@${plain}` };
}

// A premiere or a stream that is only announced stands among the uploads too.
async function newest(ask, playlistId) {
  const { items = [] } = await ask("playlistItems", { part: "contentDetails", playlistId, maxResults: 10 });
  if (!items.length) return null;
  const id = items.map((item) => item.contentDetails.videoId).join(",");
  const videos = (await ask("videos", { part: "snippet,statistics", id })).items ?? [];
  const [video] = videos
    .filter(({ snippet }) => snippet.liveBroadcastContent !== "upcoming")
    .sort((a, b) => new Date(b.snippet.publishedAt) - new Date(a.snippet.publishedAt));
  if (!video) return null;
  return {
    title: video.snippet.title,
    time: new Date(video.snippet.publishedAt).toISOString(),
    views: number(video.statistics?.viewCount),
    likes: number(video.statistics?.likeCount),
  };
}

async function request(path, query, key) {
  const answer = await fetch(`${API}/${path}?${new URLSearchParams(query)}`, { headers: { "x-goog-api-key": key } });
  if (answer.ok) return answer.json();
  const { error } = await answer.json().catch(() => ({}));
  const reason = [error?.details?.find((detail) => detail.reason)?.reason, error?.errors?.[0]?.reason].join(" ");
  if (/API_KEY_INVALID|badRequest/.test(reason) && answer.status === 400) throw new Error("YouTube does not accept the key");
  if (/SERVICE_DISABLED|accessNotConfigured/.test(reason)) throw new Error("switch on the YouTube Data API v3 in the project of the key");
  if (/API_KEY_\w+_BLOCKED/.test(reason)) throw new Error("the key has a restriction that keeps this plugin out");
  if (/quotaExceeded|rateLimitExceeded|RATE_LIMIT/.test(reason)) throw new Error("the key has asked YouTube too often today; it answers again tomorrow");
  throw new Error(`YouTube answered ${answer.status}`);
}

// The numbers come as texts, and some are missing if the channel hides them.
function number(text) {
  return text === undefined ? null : Number(text);
}
