const API = "https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&";
// Wikimedia wants each program to say where its makers can be reached.
const headers = { "user-agent": "inkberry-picture-of-the-day/1.0.1 (https://github.com/v-murygin/inkberry-plugins)" };

export async function load({ panel }) {
  const date = new Date().toISOString().slice(0, 10); // the picture changes at midnight UTC
  const page = `Template:Potd/${date}`;
  const { query } = await ask({
    action: "query",
    titles: page,
    generator: "images",
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: Math.max(panel.width, panel.height) > 1000 ? 1280 : 960, // two of the sizes that Wikimedia keeps ready
    iiextmetadatafilter: "Artist|LicenseShortName|ImageDescription",
  });
  const info = query?.pages?.[0]?.imageinfo?.[0];
  if (!info) throw new Error("Wikimedia Commons has no picture for today");

  const { Artist, LicenseShortName, ImageDescription } = info.extmetadata;
  const text = (await words(page, panel.language)) || (await words(page, "en")) || plain(ImageDescription?.value);
  return {
    date,
    text,
    author: short(plain(Artist?.value)),
    licence: plain(LicenseShortName?.value),
    width: info.width,
    height: info.height,
    picture: await show(info.thumburl),
  };
}

async function ask(query) {
  const answer = await fetch(API + new URLSearchParams(query), { headers });
  if (!answer.ok) throw new Error(`Wikimedia Commons answered ${answer.status}`);
  return answer.json();
}

// Volunteers describe the picture in some languages, each on a page of its own.
async function words(page, language) {
  const { parse } = await ask({ action: "parse", page: `${page} (${language.toLowerCase()})`, prop: "text" });
  return plain(/class="description[^>]*>([\s\S]*?)<\/div>/.exec(parse?.text)?.[1]);
}

// A film or a drawing may have no small JPEG or PNG. Then the page shows the words alone.
async function show(address) {
  try {
    const answer = await fetch(address, { headers });
    return answer.ok ? await answer.picture() : null;
  } catch {
    return null;
  }
}

// Some authors add their address or a whole history.
function short(text) {
  return text.length > 50 ? `${text.slice(0, 48).trim()}…` : text;
}

const SIGNS = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

// Text without the tags and signs of HTML.
function plain(html = "") {
  return html
    .replace(/<(style|script)[\s\S]*?<\/\1>|<[^>]*>/g, " ")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, number, hex, name) =>
      name ? (SIGNS[name] ?? whole) : String.fromCodePoint(number ? Number(number) : parseInt(hex, 16)))
    .replace(/\s+/g, " ")
    .replace(/ ([.,;:)])/g, "$1")
    .trim();
}
