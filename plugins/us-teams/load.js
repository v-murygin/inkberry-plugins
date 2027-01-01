// The last and the next game of a team. The leagues name their games in different ways.
const API = "https://api.balldontlie.io";
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

// When a season begins and ends, for the months without games: month and day, and the number of days.
const SEASONS = {
  mlb: { path: "/mlb/v1", start: [3, 15, 30], end: [9, 20, 50] },
  nba: { path: "/v1", start: [10, 15, 21], end: [4, 5, 82] },
  nfl: { path: "/nfl/v1", start: [9, 3, 20], end: [1, 1, 50] },
  nhl: { path: "/nhl/v1", start: [9, 25, 25], end: [4, 1, 88] },
};

export async function load({ settings, now }) {
  const isHockey = (settings.nhl ?? "none") !== "none";
  const [, league, slug] = isHockey ? ["", "nhl", settings.nhl] : /^(\w+?)-(.+)$/.exec(settings.team);
  const { path, start, end } = SEASONS[league];
  const today = Date.parse(now.slice(0, 10));

  // The teams of the NHL have only their full names there.
  const team = (await ask(`${path}/teams${isHockey ? "?per_page=100" : ""}`)).find(({ name, full_name: whole }) => {
    const words = (isHockey ? whole : name).toLowerCase().replaceAll(" ", "-");
    return isHockey ? words.endsWith(`-${slug}`) : words === slug;
  });
  if (!team) throw new Error("BALLDONTLIE does not know this team any more");

  const games = async (first, count) => {
    const dates = Array.from({ length: count }, (_, day) => `dates[]=${new Date(first + day * DAY).toISOString().slice(0, 10)}`);
    const list = await ask(`${path}/games?per_page=100&team_ids[]=${team.id}&${dates.join("&")}`);
    return list.filter((game) => game.season_type !== "spring_training").map((game) => view(game, team.id));
  };
  const last = (list) => list.filter((game) => game.state === "final").sort(byTime).at(-1);
  const next = (list) =>
    list.filter((game) => ["scheduled", "in_progress", "delayed"].includes(game.state))
      .filter((game) => Date.parse(game.time) > (game.timed ? Date.parse(now) - 5 * HOUR : today - 1))
      .sort(byTime)[0];

  const near = await games(today - 15 * DAY, 31);
  const found = { last: last(near), next: next(near) };
  // Between two seasons. During the last rounds the next game is often not known for some days.
  const isBreak = !found.last || Date.parse(found.last.time) < today - 8 * DAY;
  const year = new Date(today).getUTCFullYear();
  const day = (year, [month, day]) => Date.UTC(year, month - 1, day);
  if (!found.last) found.last = last(await games(day(day(year, end) <= today ? year : year - 1, end), end[2]));
  if (!found.next && isBreak) {
    const isOver = day(year, start) + start[2] * DAY < today;
    found.next = next(await games(day(isOver ? year + 1 : year, start), start[2]));
  }
  return { league: league.toUpperCase(), team: team.full_name ?? team.display_name, last: shown(found.last), next: shown(found.next) };

  async function ask(path) {
    const answer = await fetch(API + path, { headers: { authorization: settings["api-key"] } });
    if (answer.status === 401 && path.startsWith("/nhl/v1/games")) {
      throw new Error("this key does not open the games of the NHL: they need the plan ALL-STAR for the NHL at app.balldontlie.io");
    }
    if (answer.status === 401) throw new Error("BALLDONTLIE does not accept this key; copy it again from app.balldontlie.io");
    if (answer.status === 429) throw new Error("BALLDONTLIE was asked too often, it allows 5 requests a minute");
    if (!answer.ok) throw new Error(`BALLDONTLIE answered ${answer.status}`);
    return (await answer.json()).data;
  }
}

// What the page needs of a game.
function shown(game) {
  if (!game) return null;
  const { state, ...rest } = game;
  return rest;
}

const byTime = (a, b) => Date.parse(a.time) - Date.parse(b.time);

function view(game, id) {
  const guest = game.visitor_team ?? game.away_team;
  const home = game.home_team.id === id;
  const opponent = home ? guest : game.home_team;
  const points = [
    game.home_team_score ?? game.home_team_data?.runs ?? game.home_score,
    game.visitor_team_score ?? game.away_team_data?.runs ?? game.away_score,
  ];
  const time = game.datetime ?? game.start_time_utc ?? game.date ?? game.game_date;
  const timed = time.includes("T");
  return {
    opponent: opponent.full_name ?? opponent.display_name,
    home,
    time: timed ? new Date(time).toISOString() : time,
    timed,
    state: game.status_state,
    own: points[home ? 0 : 1] ?? null,
    other: points[home ? 1 : 0] ?? null,
  };
}
