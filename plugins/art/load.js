// A work in the public domain from one of four museums, another one each day.
const MUSEUMS = { chicago, cleveland, met, rijks };

export async function load({ settings, panel }) {
  const today = new Date();
  const day = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) / 86400000;
  // Six colours are good for paintings; lines and hatching for black and white.
  const kind = settings.kind === "fitting" ? (panel.color ? "paintings" : "prints") : settings.kind;
  const is_large = Math.max(panel.width, panel.height) > 1000;
  const work = await MUSEUMS[settings.museum]({ day, kind, is_large, colour: panel.color && settings.kind === "fitting" });
  if (!work) throw new Error("the museum has no picture of the work of today");
  const { image, title, ...words } = work;
  const answer = await fetch(image);
  if (!answer.ok) throw new Error(`the museum answered ${answer.status} for the picture`);
  return { title: short(title), ...words, picture: await answer.picture() };
}

// Some titles go on with the one in Japanese, the series or other names.
function short(title) {
  const start = title.split(/ \(|, also known as|, from the series|; /)[0];
  return title.length > 50 && start.length > 5 ? start : title;
}

async function ask(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`the museum answered ${answer.status}`);
  return answer.json();
}

// Jumps through a list, so that two days do not bring two works that stand side by side.
const pick = (day, count) => (day * 7919) % Math.max(count, 1);

// Scrolls and friezes would be a thin line on the panel.
const has_shape = ({ width, height }) => width / height > 0.45 && width / height < 2.2;

async function chicago({ day, kind, is_large, colour }) {
  const TYPES = { paintings: "Painting", prints: "Print", drawings: "Drawing and Watercolor", photographs: "Photograph" };
  const must = [
    { term: { is_public_domain: true } },
    { term: { "artwork_type_title.keyword": TYPES[kind] } },
    { exists: { field: "image_id" } },
    ...(colour ? [{ range: { colorfulness: { gte: 15 } } }] : []),
  ];
  const search = (from) => {
    const params = { query: { bool: { must } }, limit: 4, from, fields: ["title", "artist_title", "date_display", "image_id", "thumbnail"] };
    return ask(`https://api.artic.edu/api/v1/artworks/search?params=${encodeURIComponent(JSON.stringify(params))}`);
  };
  const { pagination } = await search(0);
  // The best known stand first.
  const { data } = await search(pick(day, Math.min(pagination.total, 400) - 3));
  const work = data.find((work) => work.thumbnail && has_shape(work.thumbnail));
  return work && {
    title: work.title,
    artist: work.artist_title,
    date: work.date_display,
    width: work.thumbnail.width,
    height: work.thumbnail.height,
    image: `https://www.artic.edu/iiif/2/${work.image_id}/full/${is_large ? 1686 : 843},/0/default.jpg`,
  };
}

async function cleveland({ day, kind }) {
  const TYPES = { paintings: "Painting&currently_on_view=1", prints: "Print", drawings: "Drawing", photographs: "Photograph" };
  const search = (skip) =>
    ask(`https://openaccess-api.clevelandart.org/api/artworks/?cc0=1&has_image=1&type=${TYPES[kind]}&fields=title,creators,culture,creation_date,images&limit=4&skip=${skip}`);
  const { info } = await search(0);
  const { data } = await search(pick(day, info.total - 3));
  const size = (work) => ({ width: Number(work.images?.web?.width), height: Number(work.images?.web?.height) });
  const work = data.find((work) => has_shape(size(work)));
  return work && {
    title: work.title,
    artist: work.creators[0]?.description.replace(/\s*\(.*/, "") || work.culture[0],
    date: work.creation_date,
    ...size(work),
    image: work.images.web.url,
  };
}

async function met({ day, kind }) {
  const API = "https://collectionapi.metmuseum.org/public/collection";
  const medium = kind[0].toUpperCase() + kind.slice(1);
  const { objectIDs } = await ask(`${API}/v1.1/search?isPublicDomain=true&hasImages=true&isHighlight=true&medium=${medium}&q=*&limit=500`);
  const at = pick(day, objectIDs.length);
  const works = await Promise.all([0, 1, 2, 3, 4, 5].map((n) => ask(`${API}/v1/objects/${objectIDs[(at + n * 31) % objectIDs.length]}`)));
  const work = works.find((work) => work.isPublicDomain && work.primaryImageSmall && has_shape(measure(work)));
  return work && {
    title: work.title,
    artist: work.artistDisplayName || work.culture,
    date: work.objectDate,
    ...measure(work),
    about: true,
    image: encodeURI(decodeURI(work.primaryImageSmall)),
  };
}

// The Met tells the size of the work in centimetres, not that of the picture: the shape is only about right.
function measure(work) {
  const whole = (work.measurements ?? []).find(({ elementName, elementMeasurements: size }) =>
    /^(overall|image|sheet)/i.test(elementName) && size?.Width && size.Height)?.elementMeasurements;
  return whole ? { width: whole.Width, height: whole.Height } : { width: 1, height: 1 };
}

async function rijks({ day, kind, is_large }) {
  const API = "https://data.rijksmuseum.nl";
  const ENGLISH = "300388277";
  const [first, last] = { paintings: [1600, 1890], prints: [1550, 1890], drawings: [1600, 1890], photographs: [1855, 1890] }[kind];
  // The list cannot be opened in the middle, so the day chooses a year.
  const year = first + pick(day, last - first);
  const { orderedItems } = await ask(`${API}/search/collection?type=${kind.slice(0, -1)}&imageAvailable=true&creationDate=${year}`);
  if (!orderedItems.length) return null;
  const at = pick(day, orderedItems.length);
  const follow = (link) => ask(`${API}/${link.id.split("/").at(-1)}`);
  const works = await Promise.all(orderedItems.slice(at, at + 3).map(follow));
  const work = works.find((work) => work.shows && JSON.stringify(work).includes("publicdomain/mark"));
  if (!work) return null;
  const shown = await follow(work.shows[0]);
  const file = await follow(shown.digitally_shown_by[0]);
  const service = file.access_point[0].id.split("/full/")[0];
  const { width, height } = await ask(`${service}/info.json`);

  const english = (texts, kind) => {
    const all = (texts ?? []).filter((text) => text.content && (!kind || JSON.stringify(text.classified_as ?? []).includes(kind)));
    return (all.find((text) => JSON.stringify(text.language ?? []).includes(ENGLISH)) ?? all[0])?.content;
  };
  const made = work.produced_by ?? {};
  const artist = english([...(made.part ?? []).flatMap((part) => part.referred_to_by ?? []), ...(made.referred_to_by ?? [])], "300435417");
  return {
    title: english(work.identified_by.filter((name) => name.type === "Name")),
    artist: artist?.replace(/^[^:]*: |\s*\(.*/g, ""),
    date: english(made.timespan?.identified_by),
    width,
    height,
    image: `${service}/full/${width > height ? "" : ","}${is_large ? 1600 : 1000}${width > height ? "," : ""}/0/default.jpg`,
  };
}
