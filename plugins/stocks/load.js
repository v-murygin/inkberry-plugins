// Asks for the last 30 days of trade of all symbols in one question.
const MOST = 8;

export async function load({ settings }) {
  const wanted = [...new Set(settings.symbols.split(/[,;\s]+/).map((symbol) => symbol.toUpperCase()))]
    .filter(Boolean)
    .slice(0, MOST);
  if (!wanted.length) throw new Error("name a symbol in the settings, such as AAPL");

  const address = new URL("https://api.twelvedata.com/time_series");
  address.search = new URLSearchParams({ symbol: wanted.join(","), interval: "1day", outputsize: "30" });
  const answer = await fetch(address, { headers: { authorization: `apikey ${settings["api-key"].trim()}` } });
  const all = await answer.json().catch(() => ({ code: answer.status }));
  if (!answer.ok || all.code) throw new Error(problem(all.code ?? answer.status, wanted));

  // For one symbol the service leaves out the outer object.
  const stocks = wanted.map((symbol) => read(symbol, wanted.length === 1 ? all : all[symbol]));
  const refused = wanted.map((symbol) => all[symbol]?.code).filter(Boolean);
  // Without questions left, keep the page of before instead of calling a symbol unknown.
  if (refused.includes(429)) throw new Error(problem(429, wanted));
  if (!stocks.some(({ price }) => price)) throw new Error(problem(refused[0] ?? 404, wanted));
  return { stocks };
}

function read(wanted, found) {
  const symbol = wanted.split(":")[0];
  const days = (found?.values ?? []).map(({ datetime, close }) => ({ day: datetime.slice(0, 10), price: Number(close) }));
  if (!days.length) return { symbol, price: null };
  const [last, before] = days;
  return {
    symbol,
    currency: found.meta?.currency ?? "",
    day: last.day,
    price: last.price,
    change: before ? (last.price / before.price - 1) * 100 : null,
    line: days.map(({ price }) => price).reverse(),
  };
}

function problem(code, wanted) {
  if (code === 401) return "Twelve Data does not accept the key";
  if (code === 403) return "the free plan of Twelve Data does not have one of these symbols";
  if (code === 404 || code === 400) return `Twelve Data does not know ${wanted.join(", ")}`;
  if (code === 429) return "the key has no questions left for now; it has 8 symbols a minute and 800 a day";
  return `Twelve Data answered ${code}`;
}
