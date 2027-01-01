// The round that is on now, the one before or after it, and the table of the season.
const API = "https://api.openligadb.de";
const HOUR = 3600 * 1000;

// Short names of the service that are hard to understand.
const NAMES = { FCB: "Barcelona", Madrid: "Real Madrid", "Man'City": "Man City", ManU: "Man United", S04: "Schalke" };

const ROUNDS = [[/playoff/i, "playoffs"], [/achtel/i, "last16"], [/viertel/i, "quarter"], [/halb/i, "semi"], [/fina|endspiel/i, "final"]];

export async function load({ settings, now }) {
  const league = settings.league;
  const answer = await fetch(`${API}/getmatchdata/${league}`);
  if (!answer.ok) throw new Error(`OpenLigaDB answered ${answer.status}`);
  const current = await answer.json();
  if (!current.length) throw new Error("OpenLigaDB has no games of this league now");

  const season = current[0].leagueSeason;
  const number = current[0].group.groupOrderID;
  const played = current.filter((game) => game.matchIsFinished);
  // A game that began long ago and has no result was put off.
  const isOpen = (game) => !game.matchIsFinished && new Date(game.matchDateTimeUTC) > new Date(now) - 4 * HOUR;
  const open = current.filter(isOpen);
  const early = find(settings.team, teamsOf(current));
  const isDone = open.length === 0 || (early !== null && !open.some((game) => plays(game, early)));

  // The service counts games of a cup and of the last rounds of a league as if they gave points.
  const hasTable = league !== "dfb" && title(current[0].group.groupName).kind === "matchday";
  let [before, after, table] = await Promise.all([
    !played.length && number > 1 ? ask(`getmatchdata/${league}/${season}/${number - 1}`) : [],
    isDone ? ask(`getmatchdata/${league}/${season}/${number + 1}`) : [],
    hasTable ? ask(`getbltable/${league}/${season}`) : [],
  ]);

  // Between two seasons: the first round of the new one, and the last table of the old one.
  const isOver = !open.length && !after.length;
  if (isOver) after = await ask(`getmatchdata/${league}/${season + 1}/1`);
  const isNew = table.length > 0 && table.every((team) => !team.matches);
  if (isNew) table = await ask(`getbltable/${league}/${season - 1}`);

  const last = played.length ? played : before.filter((game) => game.matchIsFinished);
  const coming = after.filter(isOpen);
  const own = find(settings.team, [...table, ...teamsOf([...last, ...open, ...coming])]);
  const next = [...open, ...coming].find((game) => plays(game, own));
  const year = isNew ? season - 1 : season;
  return {
    season: isOver || isNew ? `${year}/${String(year + 1).slice(2)}` : null,
    table: table.map((team, index) => ({
      place: index + 1,
      name: name(team),
      full: team.teamName.trim(),
      points: team.points,
      own: id(team) === own,
    })),
    last: round(last, own),
    next: round(open.length ? open : coming, own),
    game: next ? view(next, own) : null,
  };
}

async function ask(path) {
  const answer = await fetch(`${API}/${path}`);
  return answer.ok ? answer.json() : [];
}

const teamsOf = (games) => games.flatMap((game) => [game.team1, game.team2]);
const id = (team) => team.teamId || team.teamInfoId;
const plays = (game, own) => own !== null && [game.team1, game.team2].some((team) => id(team) === own);

// The team that the user means: one with just this name, or the first one that has it in its name.
function find(typed, teams) {
  const wanted = plain(typed);
  if (!wanted) return null;
  const names = (team) => [name(team), team.shortName, team.teamName].map(plain);
  const found = teams.find((team) => names(team).includes(wanted))
    ?? teams.find((team) => names(team).some((name) => name.includes(wanted)));
  return found ? id(found) : null;
}

function plain(text) {
  return (text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function name(team) {
  const short = (team.shortName || team.teamName).trim();
  return NAMES[short] ?? short;
}

// At most ten games of a round, and that of the own team is one of them.
function round(games, own) {
  if (!games.length) return null;
  const isOwn = (game) => plays(game, own);
  const shown = [...games.filter(isOwn), ...games.filter((game) => !isOwn(game))]
    .slice(0, 10)
    .map((game) => view(game, own))
    .sort((a, b) => new Date(a.time) - new Date(b.time));
  const days = (new Date(shown.at(-1).time) - new Date(shown[0].time)) / HOUR / 24;
  return { ...title(games[0].group.groupName), long: days > 6, games: shown };
}

// What the round is called in `locales/`, or its own name if it is none of these.
function title(text) {
  const [, number, kind] = /^(\d+)\.\s*(Spieltag|Runde)/.exec(text) ?? [];
  if (number) return { kind: kind === "Runde" ? "round" : "matchday", number: Number(number), name: text };
  return { kind: ROUNDS.find(([pattern]) => pattern.test(text))?.[1] ?? null, number: null, name: text };
}

function view(game, own) {
  const end = game.matchResults
    .filter((result) => result.resultTypeKind !== "HalfTime")
    .sort((a, b) => a.resultOrderID - b.resultOrderID)
    .at(-1);
  const how = `${end?.resultTypeKind} ${end?.resultName}`;
  return {
    home: name(game.team1),
    away: name(game.team2),
    time: new Date(game.matchDateTimeUTC).toISOString(),
    score: game.matchIsFinished && end ? { home: end.pointsTeam1, away: end.pointsTeam2 } : null,
    how: /Penalt|Elfm/i.test(how) ? "pens" : /ExtraTime|Nachsp|Verl/i.test(how) ? "extra" : null,
    own: plays(game, own),
  };
}
