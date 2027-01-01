// Reads RSS and Atom. An address that the user has typed needs no entry in `sites`.
export async function load({ settings }) {
  const answer = await fetch(settings.address, {
    headers: { accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
  });
  if (!answer.ok) throw new Error(`the feed answered ${answer.status}`);
  const feed = await answer.text();
  const news = [...feed.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].map(([part]) => ({
    title: text(part, "title"),
    time: time(text(part, "pubDate") || text(part, "updated") || text(part, "dc:date")),
  }));
  if (!news.length) throw new Error("this address has no feed with news");
  // The title of the feed itself stands before the first piece of news.
  const head = feed.slice(0, feed.search(/<(item|entry)[\s>]/));
  return { title: text(head, "title"), news: news.filter(({ title }) => title).slice(0, 12) };
}

// What stands in a tag, without the tags and signs of HTML.
function text(part, tag) {
  const found = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`).exec(part);
  if (!found) return "";
  const plain = found[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  return signs(signs(plain).replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

const SIGNS = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function signs(text) {
  return text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, number, hex, name) => {
    const code = number ? Number(number) : hex ? parseInt(hex, 16) : null;
    if (code === null) return SIGNS[name] ?? whole;
    return code < 0x110000 ? String.fromCodePoint(code) : whole;
  });
}

function time(written) {
  const time = new Date(written);
  return Number.isNaN(time.valueOf()) ? null : time.toISOString();
}
