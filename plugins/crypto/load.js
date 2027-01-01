// Asks for the largest coins once, finds those that the user named, and then asks for the week of each.
const API = "https://api.coinpaprika.com/v1/tickers";
const MOST = 6;

export async function load({ now, settings }) {
  const wanted = [...new Set(settings.coins.split(/[,;]/).map((name) => name.trim().toLowerCase()))]
    .filter(Boolean)
    .slice(0, MOST);
  if (!wanted.length) throw new Error("name a coin in the settings, such as Bitcoin");

  const currency = settings.currency.toUpperCase();
  const answer = await fetch(`${API}?quotes=${currency}&limit=250`);
  if (!answer.ok) throw new Error(problem(answer.status));
  const all = await answer.json();

  // Who names a coin twice, as BTC and Bitcoin, gets it once.
  const found = wanted.map((name) => ({ name, coin: find(all, name) }))
    .filter(({ coin }, at, list) => !coin || list.findIndex((other) => other.coin === coin) === at);
  if (!found.some(({ coin }) => coin)) throw new Error(`none of these coins is known: ${wanted.join(", ")}`);

  const weeks = await Promise.allSettled(found.map(({ coin }) => (coin ? week(coin.id, now) : [])));
  return {
    currency,
    coins: found.map(({ name, coin }, place) => {
      if (!coin) return { name, price: null };
      const { price, percent_change_24h: change } = coin.quotes[currency];
      return {
        name: coin.name.replace(/\s*\(.*\)$/, ""),
        symbol: coin.symbol,
        price,
        change,
        week: weeks[place].status === "fulfilled" ? weeks[place].value : [],
      };
    }),
  };
}

// By name, by symbol, by the service's own word for it (bnb-binance-coin), then by the beginning.
// The list begins with the largest coin, so that one wins.
function find(all, wanted) {
  const name = wanted === "ripple" ? "xrp" : wanted;
  const word = name.replace(/\s+/g, "-");
  return (
    all.find((coin) => coin.name.toLowerCase() === name) ??
    all.find((coin) => coin.symbol.toLowerCase() === name) ??
    all.find((coin) => coin.id.endsWith(`-${word}`)) ??
    all.find((coin) => coin.name.toLowerCase().startsWith(name) || coin.name.toLowerCase().includes(`prev. ${name}`))
  );
}

// One price for each day, in dollars: the service has no others, and the line shows only the shape.
async function week(id, now) {
  const start = new Date(new Date(now).valueOf() - 7 * 86400000).toISOString().slice(0, 10);
  const answer = await fetch(`${API}/${id}/historical?start=${start}&interval=1d`);
  if (!answer.ok) return [];
  return (await answer.json()).map(({ price }) => price);
}

function problem(status) {
  if (status === 402 || status === 429) return "CoinPaprika has had too many questions from this address; it answers again later";
  return `CoinPaprika answered ${status}`;
}
