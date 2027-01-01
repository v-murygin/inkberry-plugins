// The service answers for one day and all its countries at once. Three days are enough for today and
// tomorrow until the next question, a day later.
const COUNTRIES = ["at", "bg", "hr", "cz", "dk", "ee", "fi", "fr", "de", "gr", "hu", "it", "lv", "lt", "pl", "sk", "es", "se", "us"];

// A few days on which the service breaks a holiday or a remark into parts as if they were names.
const BROKEN = [
  ["u., Eva Hl., Abend", "Eva"],
  ["Christfest, (Weihnachten)", "Weihnachten"],
  ["Heilige, 3 Könige", "Heilige Drei Könige"],
  ["Josef, d., Arbeiter", "Josef der Arbeiter"],
  ["Christmas (Božić], hence Božidar", "Božidar"],
];

export async function load({ now, settings, panel }) {
  const country = settings.country === "panel" ? (panel.region ?? "").toLowerCase() : settings.country;
  if (!COUNTRIES.includes(country)) throw new Error("there are no name days for the country of this panel; choose another one in the settings");

  const today = new Date(now);
  const days = [0, 1, 2].map((n) => new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + n)));
  return {
    country,
    days: await Promise.all(days.map(async (day) => ({
      date: day.toISOString().slice(0, 10),
      names: await namesOf(day.getUTCDate(), day.getUTCMonth() + 1, country),
    }))),
  };
}

async function namesOf(day, month, country) {
  const answer = await fetch(`https://nameday.abalin.net/api/V2/date?day=${day}&month=${month}`);
  if (!answer.ok) throw new Error(`the service for name days answered ${answer.status}`);
  const given = (await answer.json()).data?.[country];
  if (!given) throw new Error("the service for name days answered without this country");
  const names = BROKEN.reduce((names, [broken, whole]) => names.replace(broken, whole), given);
  // "n/a" is a day without names, and a part such as "v.D." belongs to the name before it.
  return names.split(",").map((name) => name.trim()).filter((name) => /\p{L}{2}/u.test(name));
}
