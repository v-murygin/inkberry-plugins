// The first four posters of a list of TMDB, and one film in full, another one every three hours.
const API = "https://api.themoviedb.org/3/movie";
const LISTS = { cinema: "now_playing", soon: "upcoming", popular: "popular" };
const SLOT = 3 * 3600 * 1000;

export async function load({ settings, panel, now }) {
  let films = (await list(settings, panel)).filter((film) => film.poster_path && film.title);
  // "Upcoming" also has films that began some days ago.
  if (settings.show === "soon") films = films.filter((film) => film.release_date > now.slice(0, 10));
  films = films.slice(0, 12);
  if (!films.length) return { posters: [], film: null };

  const size = Math.max(panel.width, panel.height) > 1000 ? "w780" : "w342";
  const turn = films[Math.floor(new Date(now) / SLOT) % films.length];
  const shown = [...new Set([...films.slice(0, 4), turn])];
  const pictures = await Promise.all(shown.map((film) => poster(film, size)));
  const ready = shown.map((film, index) => view(film, pictures[index])).filter((film) => film.poster);
  if (!ready.length) throw new Error("TMDB gave none of the posters");
  return {
    posters: ready.filter((film) => films.slice(0, 4).some(({ id }) => id === film.id)),
    film: ready.find((film) => film.id === turn.id) ?? ready[0],
  };
}

async function list({ key, show }, { language, region }) {
  const address = new URL(`${API}/${LISTS[show]}`);
  address.searchParams.set("language", language.startsWith("zh") ? "zh-CN" : language);
  if (region) address.searchParams.set("region", region);
  // An account has two of them: a short key for the address and a long token for a header.
  const typed = key.trim();
  const headers = {};
  if (typed.length > 40) headers.authorization = `Bearer ${typed}`;
  else address.searchParams.set("api_key", typed);

  const answer = await fetch(address, { headers });
  if (answer.status === 401) throw new Error("TMDB does not know this key: copy it again from the settings of your account");
  if (!answer.ok) throw new Error(`TMDB answered ${answer.status}`);
  return (await answer.json()).results;
}

async function poster(film, size) {
  const answer = await fetch(`https://image.tmdb.org/t/p/${size}${film.poster_path}`);
  return answer.ok ? answer.picture() : null;
}

function view(film, picture) {
  return {
    id: film.id,
    title: film.title,
    date: film.release_date || null,
    // A handful of votes says nothing.
    rating: film.vote_count >= 20 ? Math.round(film.vote_average * 10) / 10 : null,
    overview: film.overview || null,
    poster: picture,
  };
}
