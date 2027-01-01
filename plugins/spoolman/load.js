// The spools of a Spoolman, the emptiest first, each with its colour as a word.
const MOST = 100;

export async function load({ settings }) {
  const answer = await fetch(new URL("/api/v1/spool?sort=remaining_weight:asc&limit=400", settings.address));
  if (answer.status === 401 || answer.status === 403) throw new Error("Something in front of Spoolman asks for a password, which this plugin cannot give");
  if (answer.status === 404) throw new Error("There is no Spoolman at this address");
  if (!answer.ok) throw new Error(`Spoolman answered ${answer.status}`);
  const spools = await answer.json().catch(() => null);
  if (!Array.isArray(spools)) throw new Error("There is no Spoolman at this address");

  // Without the weight of a full spool, Spoolman does not know what is left.
  const weighed = spools.filter((spool) => typeof spool.remaining_weight === "number");
  return {
    total: Number(answer.headers.get("x-total-count")) || spools.length,
    low: weighed.filter((spool) => spool.remaining_weight < Number(settings.low)).length,
    list: weighed.slice(0, MOST).map(({ id, remaining_weight, filament }) => ({
      id,
      grams: Math.round(remaining_weight),
      material: filament.material ?? null,
      colour: filament.multi_color_hexes ? "several" : word(filament.color_hex),
      maker: filament.vendor?.name ?? null,
      name: filament.name ?? null,
    })),
  };
}

// The word for a colour such as 1A2B3C, or 1A2B3C80 with how much of it covers.
function word(hex) {
  if (!hex) return null;
  const [r, g, b, cover = 1] = hex.match(/../g).map((part) => parseInt(part, 16) / 255);
  if (cover < 0.6) return "clear";
  const most = Math.max(r, g, b);
  const range = most - Math.min(r, g, b);
  const light = most - range / 2;
  const strength = range / (1 - Math.abs(2 * light - 1) || 1);

  if (light < 0.12 || (range < 0.075 && light < 0.25)) return "black";
  if (light > 0.94 || (range < 0.075 && light > 0.88)) return "white";
  if (range < 0.075) return "grey";

  const sixth = most === r ? (g - b) / range : most === g ? 2 + (b - r) / range : 4 + (r - g) / range;
  const hue = (sixth * 60 + 360) % 360;
  if (hue >= 12 && hue < 70 && light > 0.6 && (light > 0.8 || strength < 0.6)) return "beige";
  if (hue >= 12 && hue < 50 && (light < 0.36 || (light < 0.5 && strength < 0.7))) return "brown";
  if (hue < 12 || hue >= 345) return light > 0.7 ? "pink" : "red";
  if (hue < 40) return "orange";
  if (hue < 68) return light < 0.33 ? "green" : "yellow";
  if (hue < 160) return "green";
  if (hue < 195) return "turquoise";
  if (hue < 250) return "blue";
  if (hue < 290) return "purple";
  return light < 0.35 ? "purple" : "pink";
}
