// The next race with its weekend, and the table of the drivers.
const API = "https://api.jolpi.ca/ergast/f1";
const HOUR = 3600 * 1000;
const SESSIONS = {
  FirstPractice: "practice1",
  SecondPractice: "practice2",
  ThirdPractice: "practice3",
  SprintQualifying: "sprintquali",
  Sprint: "sprint",
  Qualifying: "quali",
};

export async function load({ settings, now }) {
  const [calendar, standings] = await Promise.all([ask("current/races"), ask("current/driverstandings")]);
  const season = Number(calendar.RaceTable.season);
  const is_coming = (race) => new Date(moment(race)) > new Date(now) - 3 * HOUR;

  let races = calendar.RaceTable.Races;
  let next = races.find(is_coming);
  if (!next && races.length) {
    races = (await ask(`${season + 1}/races`)).RaceTable.Races;
    next = races.find(is_coming);
  }
  // Before the first race of a year the last table is that of the year before.
  let [table] = standings.StandingsTable.StandingsLists;
  if (!table) [table] = (await ask(`${season - 1}/driverstandings`)).StandingsTable.StandingsLists;

  return {
    race: next ? { ...view(next), rounds: races.length, later: later(races, next) } : null,
    table: table ? { season: table.season, drivers: drivers(table.DriverStandings, settings.driver) } : null,
  };
}

async function ask(path) {
  const answer = await fetch(`${API}/${path}.json?limit=100`);
  if (!answer.ok) throw new Error(`Jolpica answered ${answer.status}`);
  return (await answer.json()).MRData;
}

// Early in a year some races have only a day. They count until it is over.
const moment = ({ date, time }) => (time ? `${date}T${time}` : `${date}T23:59:59Z`);

const later = (races, next) =>
  races.slice(races.indexOf(next) + 1, races.indexOf(next) + 7).map(({ date, raceName }) => ({ date, name: raceName }));

function view(race) {
  const sessions = Object.entries(SESSIONS)
    .filter(([key]) => race[key]?.time)
    .map(([key, kind]) => ({ kind, time: new Date(moment(race[key])).toISOString() }));
  const time = race.time ? new Date(moment(race)).toISOString() : null;
  if (time) sessions.push({ kind: "race", time });
  return {
    round: Number(race.round),
    name: race.raceName,
    circuit: race.Circuit.circuitName,
    date: race.date,
    time,
    sessions: sessions.sort((a, b) => a.time.localeCompare(b.time)),
  };
}

function drivers(standings, typed) {
  const wanted = plain(typed);
  return standings.map(({ Driver: driver, Constructors: teams, points }, index) => {
    const names = [driver.familyName, driver.code, `${driver.givenName} ${driver.familyName}`];
    return {
      place: index + 1,
      name: driver.familyName,
      full: `${driver.givenName} ${driver.familyName}`,
      team: (teams.at(-1)?.name ?? "").replace(/^RB F1 Team$/, "Racing Bulls").replace(/ F1 Team$/, ""),
      points: Number(points),
      own: wanted !== "" && names.some((name) => plain(name) === wanted),
    };
  });
}

function plain(text) {
  return (text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}
