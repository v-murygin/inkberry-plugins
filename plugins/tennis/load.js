const SLAMS = ["grand_slam"];
const LARGE = [...SLAMS, "atp_finals", "wta_finals", "atp_1000", "wta_1000", "olympics", "united_cup", "davis_cup", "bjk_cup", "laver_cup"];
const TIERS = { slams: SLAMS, large: LARGE, all: [...LARGE, "atp_500", "wta_500", "atp_250", "wta_250", "next_gen_finals"] };
const ROUNDS = ["F", "SF", "QF", "R16", "R32", "R64", "R128", "RR", "BR", "ER", "Q", "Q1", "Q2", "Q3", "Q4"];
const ENDS = ["retired", "walkover", "default", "abandoned", "unresolved"];
const DAY = 86400000;

// Every source of the manifest runs this. Those of the other plan ask nothing and give null.
export async function load({ source, settings, now }) {
  const [status, plan] = source.split("-");
  if (status !== "upcoming" && (plan ?? "free") !== settings.plan) return null;

  const at = Date.parse(now);
  const day = (days) => new Date(at + days * DAY).toISOString().slice(0, 10);
  const query = new URLSearchParams({
    status: status === "results" ? "completed" : status,
    draw: "singles",
    tier: TIERS[settings.level].join(","),
    is_qualifying: "false",
    limit: "100",
  });
  if (settings.tour !== "both") query.set("gender", settings.tour);
  if (status === "upcoming") query.set("to", day(1));
  if (status === "results") query.set("from", day(-3));

  const answer = await fetch(`https://api.livetennisapi.com/api/public/v1/matches?${query}`, { headers: { "x-api-key": settings.key.trim() } });
  // The free results of this month are used up: the other matches still have a page.
  if (answer.status === 403 && status === "results" && settings.plan === "free") return [];
  if (answer.status === 401 || answer.status === 403) throw new Error("Live Tennis API refused the key, or its plan is not enough");
  if (answer.status === 429) throw new Error("Live Tennis API says that the questions of this day are used up");
  if (!answer.ok) throw new Error(`Live Tennis API answered ${answer.status}`);

  const own = [settings["player-1"], settings["player-2"]].map(simple).filter(Boolean);
  return ((await answer.json()).data ?? []).map((match) => {
    const names = [match.players?.p1?.name ?? "?", match.players?.p2?.name ?? "?"];
    const [first, second] = match.score?.games ?? [[], []];
    const start = Date.parse(match.scheduled_time ?? "");
    const mine = names.map((name) => own.some((one) => ` ${simple(name)} `.includes(` ${one} `)));
    return {
      id: match.id,
      tournament: match.tournament ?? "",
      // The service may add rounds and endings at any time, and the page has words only for these.
      round: ROUNDS.includes(match.round_code) ? match.round_code : "",
      start: isNaN(start) ? null : time(start),
      // What has not begun an hour after its time is no longer announced: this answer may be three hours old.
      until: isNaN(start) ? null : time(start + 3600000),
      names,
      short: names.map(short),
      mine,
      own: mine[0] || mine[1],
      sets: first.map((games, i) => [games, second[i] ?? 0]),
      winner: match.winner ?? 0,
      ended: ENDS.includes(match.outcome) ? match.outcome : null,
    };
  });
}

const time = (at) => new Date(at).toISOString().slice(0, 19) + "Z";

// "Gaël Monfils" is found by "monfils", and "Auger-Aliassime" by "auger aliassime".
const simple = (text) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// "Alex de Minaur" becomes "A. de Minaur"; "Sinner J." stays.
function short(name) {
  const [first, ...rest] = name.split(" ");
  return rest.length && !/\.$/.test(name) ? `${first[0]}. ${rest.join(" ")}` : name;
}
