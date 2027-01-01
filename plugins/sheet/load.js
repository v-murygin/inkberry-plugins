// Reads a table as CSV: from Google Sheets, whose address stands in the browser in several forms, or
// from any other address as it is.
const ROWS = 12;
const COLUMNS = 6;
const LETTERS = 120;
const CLOSED = "Google does not give this sheet to everybody: open it, choose File, Share, Publish to web, and enter the address from there";

export async function load({ settings }) {
  const address = csv(settings.address.trim());
  const is_google = address.startsWith("https://docs.google.com/");
  let answer;
  try {
    answer = await fetch(address);
  } catch (error) {
    // A sheet that is not public leads on to the page where one signs in, which is not in `sites`.
    if (is_google && /sites|redirect/i.test(String(error))) throw new Error(CLOSED);
    throw error;
  }
  if (is_google && [401, 403].includes(answer.status)) throw new Error(CLOSED);
  if (is_google && [400, 404].includes(answer.status)) throw new Error("Google does not know this sheet, or it is not published any more");
  if (!answer.ok) throw new Error(`the address answered ${answer.status}`);
  const text = (await answer.text()).replace(/^\uFEFF/, "");
  if (/^\s*<(!doctype|html|\?xml)/i.test(text)) throw new Error(is_google ? CLOSED : "this address is a page and no CSV file");

  const all = parse(text, separator(text)).map((row) => row.map(tidy));
  const width = Math.max(0, ...all.map((row) => row.findLastIndex(Boolean) + 1));
  const used = Array.from({ length: width }, (_, at) => at).filter((at) => all.some((row) => row[at])).slice(0, COLUMNS);
  const rows = all.map((row) => used.map((at) => row[at] ?? "")).filter((row) => row.some(Boolean));
  const first = settings.headings && rows.length > 1 ? rows.shift() : null;
  const numbers = used.map((_, at) => rows.every((row) => !row[at] || /^[^\p{L}]*\d[^\p{L}]*$/u.test(row[at])));
  return { headings: first, numbers, rows: rows.slice(0, ROWS) };
}

// https://docs.google.com/spreadsheets/d/e/KEY/pubhtml?gid=0 is a published sheet, and
// https://docs.google.com/spreadsheets/d/ID/edit#gid=0 one that everybody with the link may read.
function csv(address) {
  const sheet = /^https?:\/\/docs\.google\.com\/spreadsheets\/(?:u\/\d+\/)?d\/(e\/)?([\w-]+)/.exec(address);
  if (!sheet) return address;
  const [, published, id] = sheet;
  const tab = /[?&#]gid=(\d+)/.exec(address)?.[1];
  const which = tab ? `&gid=${tab}` : "";
  return published
    ? `https://docs.google.com/spreadsheets/d/e/${id}/pub?output=csv${which}${which && "&single=true"}`
    : `https://docs.google.com/spreadsheets/d/${id}/export?format=csv${which}`;
}

// What stands most often in the first line, outside of quotes.
function separator(text) {
  const line = text.replace(/"[^"]*"/g, "").split(/\r?\n/, 1)[0];
  const count = (sign) => line.split(sign).length;
  return [",", ";", "\t"].reduce((best, sign) => (count(sign) > count(best) ? sign : best));
}

// By RFC 4180: a cell in quotes may hold the separator, new lines, and quotes that stand there twice.
function parse(text, sign) {
  const rows = [[]];
  let cell = "";
  let quoted = false;
  for (let at = 0; at < text.length && rows.length <= ROWS * 4; at++) {
    const letter = text[at];
    if (quoted) {
      if (letter !== '"') cell += letter;
      else if (text[at + 1] === '"') { cell += '"'; at++; } else quoted = false;
    } else if (letter === '"' && !cell) quoted = true;
    else if (letter === sign || letter === "\n") {
      rows.at(-1).push(cell);
      cell = "";
      if (letter === "\n") rows.push([]);
    } else if (letter !== "\r") cell += letter;
  }
  rows.at(-1).push(cell);
  return rows;
}

function tidy(cell) {
  const text = cell.replace(/\s+/g, " ").trim();
  return text.length > LETTERS ? `${text.slice(0, LETTERS - 1)}…` : text;
}
