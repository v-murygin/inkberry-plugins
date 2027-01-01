// The picture of the day, by NASA or by Wikimedia Commons: what it shows, who made it, and the picture itself.
const NASA = "https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1&_fields=title,date,hdurl,copyright,credit";
const API = "https://commons.wikimedia.org/w/api.php?format=json&formatversion=2&";
// Wikimedia wants each program to say where its makers can be reached.
const headers = { "user-agent": "inkberry-picture-of-the-day/1.1.0 (https://github.com/v-murygin/inkberry-plugins)" };

export async function load({ settings, panel }) {
  return settings.from === "commons" ? fromCommons(panel) : fromNasa();
}

async function fromNasa() {
  const answer = await fetch(NASA);
  if (!answer.ok) throw new Error(`NASA answered ${answer.status}`);
  const [{ title, date, hdurl, copyright, credit }] = await answer.json();
  return {
    date,
    text: plain(title),
    // "NASA/ESA" is two links, and no space belongs between them.
    author: plain((copyright || credit || "").replace(/<\/?a\b[^>]*>/gi, "")),
    source: "NASA APOD",
    // On some days it is a film. Then this is a picture of it, or nothing.
    picture: hdurl ? await show(smaller(hdurl)) : null,
  };
}

// The original can have more than 10 MB, so ask for one that NASA has made smaller.
function smaller(original) {
  const address = new URL(original.replace("/content/dam/", "/dynamicimage/assets/"));
  address.search = "?w=1600&h=1600&fit=clip";
  return address;
}

async function fromCommons(panel) {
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
    source: "Wikimedia Commons",
    width: info.width,
    height: info.height,
    picture: await show(info.thumburl, { headers }),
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
async function show(address, options) {
  try {
    const answer = await fetch(address, options);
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
