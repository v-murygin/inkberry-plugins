// A random photo of a theme from the featured pictures of Wikimedia Commons.

// What the photos show, by its number in Wikidata.
const THEMES = {
  mountains: ["Q8502", "Q46831"],
  water: ["Q23397", "Q165", "Q34038", "Q40080"], // lake, sea, waterfall, beach
  forests: ["Q4421"],
  flowers: ["Q506"],
  birds: ["Q5113"],
  castles: ["Q23413"],
  winter: ["Q7561", "Q1311"], // snow, winter
  sunsets: ["Q166564"],
  space: ["Q4169", "Q318"], // nebula, galaxy
};
// Wikimedia wants each program to say where its makers can be reached.
const headers = { "user-agent": "inkberry-wallpaper/1.0.1 (https://github.com/v-murygin/inkberry-plugins)" };

export async function load({ source, settings, panel }) {
  if (source !== settings.every) return null;
  const shows = THEMES[settings.theme].map((number) => `P180=${number}`).join("|");
  const query = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrnamespace: "6",
    gsrsearch: `haswbstatement:${shows} haswbstatement:P6731=Q63348049`, // it is a featured picture
    gsrsort: "random",
    gsrlimit: "50",
    prop: "imageinfo",
    iiprop: "url|size|extmetadata",
    iiurlwidth: Math.max(panel.width, panel.height) > 1000 ? 1920 : 960, // two of the sizes that Wikimedia keeps ready
    iiextmetadatafilter: "Artist|LicenseShortName",
  });
  const answer = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, { headers });
  if (!answer.ok) throw new Error(`Wikimedia Commons answered ${answer.status}`);
  const pages = (await answer.json()).query?.pages ?? [];

  // The first one that fits the panel, or the one that loses least at its edges.
  const loss = ({ width, height }) => Math.abs(Math.log(width / height / (panel.width / panel.height)));
  const photos = pages.sort((a, b) => a.index - b.index).map((page) => page.imageinfo[0]);
  const photo = photos.find((photo) => loss(photo) < 0.3) ?? photos.sort((a, b) => loss(a) - loss(b))[0];
  if (!photo) throw new Error("Wikimedia Commons has found no photo");

  const file = await fetch(photo.thumburl, { headers });
  if (!file.ok) throw new Error(`Wikimedia Commons answered ${file.status} for the photo`);
  return {
    author: plain(photo.extmetadata.Artist?.value),
    licence: plain(photo.extmetadata.LicenseShortName?.value),
    picture: await file.picture(),
  };
}

const SIGNS = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

// Text without the tags and signs of HTML. Some authors add their address or a whole history.
function plain(html = "") {
  const text = html
    .replace(/<(style|script)[\s\S]*?<\/\1>|<[^>]*>/g, " ")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, number, hex, name) =>
      name ? (SIGNS[name] ?? whole) : String.fromCodePoint(number ? Number(number) : parseInt(hex, 16)))
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 50 ? `${text.slice(0, 48).trim()}…` : text;
}
