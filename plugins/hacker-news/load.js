// The first stories of Hacker News, which gives their numbers first and then each story by itself, or of Lobsters.
const API = "https://hacker-news.firebaseio.com/v0";
const MOST = 15;

export async function load({ settings }) {
  const stories = await (settings.list === "lobsters" ? lobsters() : hackerNews(settings.list));
  if (!stories.length) throw new Error("the list of stories is empty");
  return { stories };
}

async function hackerNews(list) {
  const answer = await fetch(`${API}/${list}stories.json`);
  if (!answer.ok) throw new Error(`Hacker News answered ${answer.status}`);
  const ids = (await answer.json()).slice(0, MOST);
  const items = await Promise.allSettled(ids.map(async (id) => (await fetch(`${API}/item/${id}.json`)).json()));
  return items
    .map(({ value }) => value)
    // An item that has been taken away is `null` or has no title.
    .filter((item) => item?.title && !item.dead)
    // Advertisements for jobs have no comments.
    .map(({ title, score, descendants }) => ({ title, points: score ?? null, comments: descendants ?? null }));
}

// The feed has neither points nor comments, but the topics.
async function lobsters() {
  const answer = await fetch("https://lobste.rs/rss");
  if (!answer.ok) throw new Error(`Lobsters answered ${answer.status}`);
  return [...(await answer.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, MOST).map(([, item]) => ({
    title: text(/<title>([\s\S]*?)<\/title>/.exec(item)?.[1] ?? ""),
    topics: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].slice(0, 2).map(([, topic]) => text(topic)),
  }));
}

const SIGNS = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function text(xml) {
  return xml
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, number, hex, name) =>
      name ? SIGNS[name] ?? whole : String.fromCodePoint(number ? Number(number) : parseInt(hex, 16)))
    .trim();
}
