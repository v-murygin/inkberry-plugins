// Asks for the words of today and tomorrow, so that the page can change at midnight.
const PAGE = "https://en.wiktionary.org/w/api.php?action=parse&prop=text&format=json&formatversion=2&page=";
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
// Wikimedia wants each program to say where its makers can be reached.
const headers = { "user-agent": "inkberry-word-of-the-day/1.0.1 (https://github.com/v-murygin/inkberry-plugins)" };

export async function load() {
  const now = new Date();
  const [today, tomorrow] = await Promise.all([0, 1].map((days) =>
    word(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days))));
  if (!today) throw new Error("Wiktionary has no word for today");
  return { days: [today, tomorrow].filter(Boolean) };
}

async function word(day) {
  const [year, month, date] = [day.getFullYear(), day.getMonth(), day.getDate()];
  const answer = await fetch(`${PAGE}Wiktionary:Word_of_the_day/${year}/${MONTHS[month]}_${date}`, { headers });
  if (!answer.ok) throw new Error(`Wiktionary answered ${answer.status}`);
  // A page that nobody has written yet is an answer without `parse`.
  const { parse } = await answer.json();
  const found = /id="WOTD-rss-title"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<i>([\s\S]*?)<\/i>/.exec(parse?.text ?? "");
  if (!found) return null;
  return {
    date: [year, month + 1, date].map((part) => String(part).padStart(2, "0")).join("-"),
    word: plain(found[1]),
    kind: plain(found[2]),
    meanings: meanings(parse.text.slice(parse.text.indexOf('id="WOTD-rss-description"'))),
  };
}

// The first list only: a second one belongs to the same word as another part of speech.
// Meanings can lie within each other. One that has only a label, such as "(transitive)", is left out.
function meanings(html) {
  const open = [];
  const all = [];
  let depth = 0;
  for (const [, tag, text] of html.slice(Math.max(html.indexOf("<ol"), 0)).matchAll(/(<[^>]*>)?([^<]*)/g)) {
    if (/^<ol\b/.test(tag)) depth += 1;
    if (/^<\/ol/.test(tag) && --depth === 0) break;
    if (/^<li\b/.test(tag)) {
      const parts = [];
      open.push(parts);
      all.push(parts);
    }
    if (/^<\/li/.test(tag)) open.pop();
    open.at(-1)?.push(text);
  }
  return all
    .map((parts) => plain(parts.join("")).replace(/\s*\[(\.\.\.|…)\]$/, ""))
    .filter((text) => text && !/^\([^)]*\)$/.test(text))
    .slice(0, 3);
}

const SIGNS = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function plain(html) {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (whole, number, hex, name) =>
      name ? SIGNS[name] ?? whole : String.fromCodePoint(number ? Number(number) : parseInt(hex, 16)))
    .replace(/\s+/g, " ")
    .trim();
}
