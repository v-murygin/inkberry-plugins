// Today's front page of a newspaper, or that of the Evening Star on this day a hundred years ago.
const PAGES = "https://d2dr22b2lm4tvw.cloudfront.net"; // where the gallery of Freedom Forum keeps its pictures

export async function load({ settings }) {
  const today = new Date();
  return settings.paper === "past" ? past(today) : present(today, settings.paper);
}

// Some papers come out late or not every day: then the last one of the week before.
async function present(today, paper) {
  for (let back = 0; back < 7; back++) {
    const date = iso(today.getFullYear(), today.getMonth(), today.getDate() - back);
    const answer = await fetch(`${PAGES}/${paper}/${date}/front-page-large.jpg`);
    if (answer.ok) return { date, picture: await answer.picture() };
    if (answer.status !== 403 && answer.status !== 404) throw new Error(`Freedom Forum answered ${answer.status}`);
  }
  throw new Error("Freedom Forum has no front page of this newspaper from the last week");
}

async function past(today) {
  const date = iso(today.getFullYear() - 100, today.getMonth(), today.getDate());
  const answer = await fetch(`https://www.loc.gov/item/sn83045462/${date}/ed-1/?fo=json`);
  if (!answer.ok) throw new Error(`the Library of Congress answered ${answer.status}`);
  const { resources } = await answer.json();
  const scan = resources?.[0]?.files?.[0]?.find((file) => file.info);
  if (!scan) throw new Error("the Library of Congress has no Evening Star of this day");
  // Without the dark edges of the film.
  const picture = await fetch(scan.info.replace("info.json", "pct:1.5,1,97,97.5/1500,/0/default.jpg"));
  if (!picture.ok) throw new Error(`the Library of Congress answered ${picture.status} for the picture`);
  return { date, picture: await picture.picture() };
}

const iso = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
