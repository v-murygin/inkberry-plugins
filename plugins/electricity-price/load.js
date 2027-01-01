// Asks for the prices of today and tomorrow, and makes one price for each hour of them.
const PRICES = "https://api.energy-charts.info/price";
// Only zones whose prices may be shown to others, under CC BY 4.0.
const ZONES = { "de-lu": "DE-LU", "it-north": "IT-North" };

export async function load({ settings, now }) {
  const surcharge = number(settings.surcharge, "surcharge");
  const tax = number(settings.tax, "tax");
  const bzn = ZONES[settings.zone] ?? settings.zone.toUpperCase();
  const answer = await ask(bzn, day(now, 0), day(now, 1)) ?? await ask(bzn, day(now, 0), day(now, 0));
  if (!answer) throw new Error("there are no prices for today yet");

  // Most prices hold for a quarter of an hour. The hour costs what its quarters cost on average.
  const hours = new Map();
  answer.unix_seconds.forEach((second, at) => {
    const price = answer.price[at];
    if (typeof price !== "number") return;
    const hour = Math.floor(second / 3600) * 3600;
    hours.set(hour, [...(hours.get(hour) ?? []), price]);
  });
  const list = [...hours].sort(([one], [other]) => one - other).map(([hour, prices]) => {
    const exchange = prices.reduce((sum, price) => sum + price, 0) / prices.length / 10;
    return {
      from: text(hour),
      to: text(hour + 3600),
      // From euros for 1000 kWh to cents for one.
      price: Math.round((exchange + surcharge) * (1 + tax / 100) * 100) / 100,
    };
  });
  return { hours: list };
}

// None if the service has no prices for these days.
async function ask(bzn, start, end) {
  const answer = await fetch(`${PRICES}?${new URLSearchParams({ bzn, start, end })}`);
  if (answer.status === 404) return null;
  if (answer.status === 429) throw new Error("Energy-Charts has had too many questions from this address; it answers again later");
  if (!answer.ok) throw new Error(`Energy-Charts answered ${answer.status}`);
  return answer.json();
}

function number(typed, name) {
  const found = Number(typed.trim().replace(",", "."));
  if (Number.isNaN(found)) throw new Error(`the ${name} has to be a number such as 12.5`);
  return found;
}

// The day so many days from now, at the user's place.
function day(now, after) {
  const date = new Date(now);
  date.setDate(date.getDate() + after);
  const two = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function text(seconds) {
  return new Date(seconds * 1000).toISOString().replace(".000Z", "Z");
}
