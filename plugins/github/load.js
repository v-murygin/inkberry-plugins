// Asks GitHub for the calendar of contributions of one person, and counts the streaks in it.
const FIELDS = `login contributionsCollection { contributionCalendar {
  totalContributions weeks { contributionDays { date contributionCount contributionLevel } }
} }`;
const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

export async function load({ settings }) {
  const user = settings.user.trim().replace(/^@/, "");
  const query = user
    ? `query ($user: String!) { person: user(login: $user) { ${FIELDS} } }`
    : `query { person: viewer { ${FIELDS} } }`;
  const answer = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${settings.token.trim()}`,
    },
    body: JSON.stringify({ query, variables: user ? { user } : {} }),
  });
  if (answer.status === 401) throw new Error("GitHub does not accept the token. It may have expired: make a new one");
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
  const { data, errors } = await answer.json();
  if (errors?.some(({ type }) => type === "NOT_FOUND")) throw new Error(`GitHub knows nobody with the name ${user}`);
  if (!data?.person) throw new Error(`GitHub says: ${errors?.[0]?.message ?? "nothing"}`);

  const { totalContributions, weeks } = data.person.contributionsCollection.contributionCalendar;
  const days = weeks.flatMap((week) => week.contributionDays);
  const counts = days.map((day) => day.contributionCount);

  let run = 0;
  const runs = counts.map((count) => (run = count ? run + 1 : 0));
  // Today is not over yet: without a contribution so far, the streak is that of yesterday.
  const streak = runs.at(-1) || runs.at(-2) || 0;

  return {
    login: data.person.login,
    total: totalContributions,
    today: counts.at(-1),
    streak,
    longest: Math.max(...runs),
    first: days[0].date,
    // A digit from 0 to 4 for each day.
    levels: days.map((day) => LEVELS.indexOf(day.contributionLevel)).join(""),
  };
}
