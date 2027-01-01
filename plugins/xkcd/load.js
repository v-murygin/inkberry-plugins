// The newest comic, or an older one that stays for a day.
export async function load({ settings, panel }) {
  if (settings.comic === "daily") {
    // Of three comics of the day, the first that is easy to read on this panel, or the one that is easiest.
    let best = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const comic = await ask(`https://xkcd.com/${older(attempt)}/info.0.json`);
      const its = comic.extra_parts ? null : await size(comic); // with these it moves or answers clicks
      if (!its) continue;
      const scale = fit(its, panel) / (Math.min(panel.width, panel.height) / 480);
      if (!best || scale > best.scale) best = { comic, its, scale };
      if (scale >= 0.9) break;
    }
    if (best) return show(best.comic, best.its, panel);
  }
  const newest = await ask("https://xkcd.com/info.0.json");
  return show(newest, await size(newest), panel);
}

async function ask(address) {
  const answer = await fetch(address);
  if (!answer.ok) throw new Error(`xkcd answered ${answer.status}`);
  return answer.json();
}

// The same number for the whole day, one of 3000. It must not depend on the newest comic, or the
// choice would change when one comes out. The first 120 are mostly JPEG, and 404 does not exist.
function older(attempt) {
  const now = new Date();
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
  const number = 121 + ((day * 7919 + attempt * 1009) % 3000);
  return number === 404 ? 405 : number;
}

// A PNG says its width and height in the bytes 16 to 23.
async function size({ img }) {
  if (!img.endsWith(".png")) return null;
  const answer = await fetch(img, { headers: { range: "bytes=16-23" } });
  if (answer.status !== 206) return null;
  const view = new DataView(await answer.arrayBuffer());
  return { width: view.getUint32(0), height: view.getUint32(4) };
}

// How much larger or smaller than on the site the whole comic is, with a title above it.
function fit({ width, height }, panel) {
  return Math.min(panel.width / width, (panel.height * 0.8) / height);
}

async function show(comic, its, panel) {
  const { num, title, alt, img } = comic;
  // The newer comics have a picture of twice the size. It is sharper where the panel shows them larger.
  let file = null;
  if (its && fit(its, panel) > 1.1) file = await fetch(img.replace(/\.png$/, "_2x.png"));
  if (!file?.ok) file = await fetch(img);
  if (!file.ok) throw new Error(`xkcd has no picture for comic ${num}`);
  const name = plain(title.replace(/<\/?\w[^>]*>/g, ""));
  return { number: num, title: name, alt: plain(alt), ...its, picture: await file.picture() };
}

// Some of the older texts have signs of HTML, such as "clich&eacute;s".
const SIGNS = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", mdash: "—", ndash: "–",
  eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ntilde: "ñ", auml: "ä", ouml: "ö", uuml: "ü",
};

function plain(text) {
  return text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, number, hex, name) =>
    name ? (SIGNS[name] ?? whole) : String.fromCodePoint(number ? Number(number) : parseInt(hex, 16)));
}
