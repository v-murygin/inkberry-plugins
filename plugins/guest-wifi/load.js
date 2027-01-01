// Draws a QR code by ISO/IEC 18004: bytes in UTF-8, versions 1 to 20, error correction L or M.

// For each version: bytes of error correction in a block, and the number of blocks.
const LEVELS = [
  {
    bits: 1, // L
    check: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28],
    blocks: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8],
  },
  {
    bits: 0, // M
    check: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26],
    blocks: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16],
  },
];
// The empty edge that a reader needs, on both sides together.
const EDGE = 8;

export async function load({ settings, panel }) {
  const bytes = [...new TextEncoder().encode(content(settings))];
  const { version, level } = smallest(bytes.length);
  const size = 17 + 4 * version;
  // A camera needs two pixels for each square.
  if (!version || (size + EDGE) * 2 > Math.min(panel.width, panel.height)) {
    throw new Error("this text is too long for a code on this panel");
  }
  return { size, rows: draw(bytes, version, level).map(runs) };
}

function content({ kind, network, password, text }) {
  if (kind === "text") {
    if (!text.trim()) throw new Error("enter a text or a link in the settings");
    return text.trim();
  }
  const name = network.trim();
  if (!name) throw new Error("enter the name of the Wi-Fi in the settings");
  const safe = (value) => value.replace(/[\\;,:"]/g, "\\$&");
  return password
    ? `WIFI:T:WPA;S:${safe(name)};P:${safe(password)};;`
    : `WIFI:T:nopass;S:${safe(name)};;`;
}

// The smallest version, and the better correction if it has room for it.
function smallest(length) {
  for (let version = 1; version <= 20; version++) {
    const needed = length + (version < 10 ? 2 : 3);
    const level = LEVELS.findLast((its) => room(version, its) >= needed);
    if (level) return { version, level };
  }
  return {};
}

// All bytes of a version, and those left for data.
function total(version) {
  let bits = (16 * version + 128) * version + 64;
  if (version > 1) {
    const marks = Math.floor(version / 7) + 2;
    bits -= (25 * marks - 10) * marks - 55;
  }
  return Math.floor((version > 6 ? bits - 36 : bits) / 8);
}

function room(version, { check, blocks }) {
  return total(version) - check[version - 1] * blocks[version - 1];
}

function draw(bytes, version, level) {
  const size = 17 + 4 * version;
  const empty = () => Array.from({ length: size }, () => Array(size).fill(0));
  const dark = empty();
  const fixed = empty();
  const set = (x, y, value) => {
    dark[y][x] = value ? 1 : 0;
    fixed[y][x] = 1;
  };

  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const [x, y, ring] = [cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy))];
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, ring !== 2 && ring !== 4);
      }
    }
  }
  const marks = places(version, size);
  const last = marks.length - 1;
  marks.forEach((cx, i) => marks.forEach((cy, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }));
  if (version > 6) {
    const bits = (version << 12) | rest(version, 12, 0x1f25);
    for (let i = 0; i < 18; i++) {
      const [a, b] = [size - 11 + (i % 3), Math.floor(i / 3)];
      set(a, b, (bits >> i) & 1);
      set(b, a, (bits >> i) & 1);
    }
  }
  const name = (mask) => {
    const data = (level.bits << 3) | mask;
    const bits = ((data << 10) | rest(data, 10, 0x537)) ^ 0x5412;
    const bit = (i) => (bits >> i) & 1;
    for (let i = 0; i < 6; i++) set(8, i, bit(i));
    set(8, 7, bit(6));
    set(8, 8, bit(7));
    set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, 1);
  };
  name(0);

  // The data go up and down in columns of two, from the right.
  const words = corrected(bytes, version, level);
  let at = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    const up = ((right + 1) & 2) === 0;
    for (let i = 0; i < size; i++) {
      const y = up ? size - 1 - i : i;
      for (const x of [right, right - 1]) {
        if (fixed[y][x]) continue;
        dark[y][x] = at < words.length * 8 ? (words[at >> 3] >> (7 - (at & 7))) & 1 : 0;
        at++;
      }
    }
  }

  const turn = (mask) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[mask](x, y)) dark[y][x] ^= 1;
    }
  };
  let best = { mask: 0, points: Infinity };
  for (let mask = 0; mask < 8; mask++) {
    turn(mask);
    name(mask);
    const points = penalty(dark);
    if (points < best.points) best = { mask, points };
    turn(mask);
  }
  turn(best.mask);
  name(best.mask);
  return dark;
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// Where the small squares lie, in both directions.
function places(version, size) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.ceil((size - 13) / (count * 2 - 2)) * 2;
  const all = [6];
  for (let i = count - 2; i >= 0; i--) all.push(size - 7 - i * step);
  return all;
}

// What is left of a division of polynomials over two.
function rest(value, bits, by) {
  let left = value << bits;
  for (let i = 31 - Math.clz32(left); i >= bits; i--) if ((left >> i) & 1) left ^= by << (i - bits);
  return left;
}

// The data in blocks, each with its bytes of error correction, and then one byte of each in turn.
function corrected(bytes, version, level) {
  const all = room(version, level);
  const count = version < 10 ? [bytes.length] : [bytes.length >> 8, bytes.length & 255];
  // Four bits for the kind, and four for the end: everything stands half a byte further on.
  const halves = [4, ...[...count, ...bytes].flatMap((byte) => [byte >> 4, byte & 15]), 0];
  const data = [];
  for (let i = 0; i < halves.length; i += 2) data.push((halves[i] << 4) | halves[i + 1]);
  for (let fill = 0xec; data.length < all; fill ^= 0xec ^ 0x11) data.push(fill);

  const blocks = level.blocks[version - 1];
  const check = level.check[version - 1];
  const short = Math.floor(all / blocks);
  const longer = all % blocks;
  const by = divisor(check);
  const parts = [];
  for (let i = 0, from = 0; i < blocks; i++) {
    const part = data.slice(from, (from += short + (i >= blocks - longer ? 1 : 0)));
    parts.push({ part, extra: remainder(part, by) });
  }
  const mixed = [];
  for (let i = 0; i <= short; i++) for (const { part } of parts) if (i < part.length) mixed.push(part[i]);
  for (let i = 0; i < check; i++) for (const { extra } of parts) mixed.push(extra[i]);
  return mixed;
}

// Reed-Solomon in the field of 256 numbers that the standard names.
const POWER = [];
for (let i = 0, x = 1; i < 255; i++) {
  POWER.push(x);
  x = (x << 1) ^ (x > 127 ? 0x11d : 0);
}
const LOG = [];
POWER.forEach((x, i) => (LOG[x] = i));
const times = (a, b) => (a && b ? POWER[(LOG[a] + LOG[b]) % 255] : 0);

function divisor(degree) {
  let all = [1];
  for (let i = 0; i < degree; i++) {
    const next = [...all, 0];
    all.forEach((x, j) => (next[j + 1] ^= times(x, POWER[i])));
    all = next;
  }
  return all.slice(1);
}

function remainder(data, by) {
  const left = by.map(() => 0);
  for (const byte of data) {
    const factor = byte ^ left.shift();
    left.push(0);
    by.forEach((x, i) => (left[i] ^= times(x, factor)));
  }
  return left;
}

// How hard a picture is to read: long lines, blocks, what looks like a corner, too much of one colour.
function penalty(dark) {
  const size = dark.length;
  let points = 0;
  const turned = dark.map((_, x) => dark.map((row) => row[x]));
  for (const lines of [dark, turned]) {
    for (const line of lines) {
      for (const [, same] of line.join("").matchAll(/(0{5,}|1{5,})/g)) points += same.length - 2;
      const wide = `0000${line.join("")}0000`;
      for (const corner of ["00001011101", "10111010000"]) {
        for (let at = wide.indexOf(corner); at >= 0; at = wide.indexOf(corner, at + 1)) points += 40;
      }
    }
  }
  let sum = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const one = dark[y][x];
      sum += one;
      if (x && y && one === dark[y][x - 1] && one === dark[y - 1][x] && one === dark[y - 1][x - 1]) points += 3;
    }
  }
  return points + Math.floor(Math.abs(sum * 20 - size * size * 10) / (size * size)) * 10;
}

// A row as where its dark pieces begin and how long they are. As one text it could contain the
// password, such as 11111111, and Inkberry would take it out.
function runs(row) {
  return [...row.join("").matchAll(/1+/g)].flatMap(({ index, 0: piece }) => [index, piece.length]);
}
