// Asks for the newest picture of the day, and then for the picture itself.
const LIST = "https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1&_fields=title,date,hdurl";

export async function load() {
  const answer = await fetch(LIST);
  if (!answer.ok) throw new Error(`NASA answered ${answer.status}`);
  const [{ title, date, hdurl }] = await answer.json();

  // On some days it is a film. Then this is a picture of it, or nothing.
  return { title, date, picture: hdurl ? await show(hdurl) : null };
}

// The original can have more than 10 MB, so ask for one that NASA has made smaller.
async function show(original) {
  const address = new URL(original.replace("/content/dam/", "/dynamicimage/assets/"));
  address.search = "?w=1600&h=1600&fit=clip";
  const answer = await fetch(address);
  return answer.ok ? answer.picture() : null;
}
