// What plays now and what is new, as { kind, title, by, year, season, episode, more, cover }.
// Each server gives `playing`, `added` with the newest first, and `cover`, which asks for a picture.
export async function load({ settings, panel }) {
  const { playing, added, cover } = await { jellyfin, plex, navidrome }[settings.server](settings);
  // What plays is an extra: if only that fails, the rest still appears.
  const now = settings.playing ? await playing().catch(() => null) : null;
  const items = [...(now ? [now] : []), ...together(await added()).filter((its) => !now || ["title", "kind", "season", "episode"].some((key) => its[key] !== now[key]))].slice(0, 5);
  const size = Math.max(panel.width, panel.height);
  const pictures = await Promise.all(items.map(async (item, i) => {
    if (!item.cover) return null;
    // A cover that is missing or no JPEG or PNG must not stop the page.
    try {
      const file = await cover(item.cover, i ? size / 2 : size);
      return file.ok ? await file.picture() : null;
    } catch {
      return null;
    }
  }));
  const [first = null, ...others] = items.map((item, i) => ({ ...item, cover: pictures[i] }));
  return { is_playing: Boolean(now), first, others };
}

// Several new episodes of a series are one entry.
function together(items) {
  const series = new Map();
  return items.filter((item) => {
    if (item.kind !== "episode") return true;
    const known = series.get(item.title);
    if (known) known.more += 1;
    else series.set(item.title, Object.assign(item, { more: 1 }));
    return !known;
  });
}

async function ask(name, address, options) {
  const answer = await fetch(address, options);
  if (answer.status === 401 || answer.status === 403) throw new Error(`${name} refused the key`);
  if (!answer.ok) throw new Error(`${name} answered ${answer.status}`);
  try {
    return await answer.json();
  } catch {
    throw new Error(`there is no ${name} at this address`);
  }
}

function jellyfin({ address, "jellyfin-key": key }) {
  // The address can have a path: http://192.168.1.10/jellyfin.
  const at = (path) => `${address.replace(/\/+$/, "")}${path}`;
  const options = { headers: { authorization: `MediaBrowser Token="${key}"` } };
  const read = (its) => ({
    kind: { Movie: "film", Episode: "episode", MusicAlbum: "album", Audio: "song" }[its.Type] ?? "other",
    title: its.SeriesName ?? its.Name,
    by: its.AlbumArtist ?? its.Artists?.[0] ?? null,
    year: its.ProductionYear ?? null,
    season: its.ParentIndexNumber ?? null,
    episode: its.IndexNumber ?? null,
    cover: its.SeriesId ?? (its.ImageTags?.Primary ? its.Id : its.AlbumPrimaryImageTag ? its.AlbumId : null),
  });
  return {
    async playing() {
      const sessions = await ask("Jellyfin", at("/Sessions?activeWithinSeconds=960"), options);
      const one = sessions.find((its) => its.NowPlayingItem && !its.PlayState?.IsPaused);
      return one ? read(one.NowPlayingItem) : null;
    },
    async added() {
      const query = "recursive=true&includeItemTypes=Movie,Episode,MusicAlbum&sortBy=DateCreated&sortOrder=Descending&limit=60&enableUserData=false&enableTotalRecordCount=false&excludeLocationTypes=Virtual";
      return (await ask("Jellyfin", at(`/Items?${query}`), options)).Items.map(read);
    },
    cover: (id, size) => fetch(at(`/Items/${id}/Images/Primary?maxHeight=${size}&quality=90&format=Jpg`), options),
  };
}

function plex({ address, "plex-token": key }) {
  const headers = { "x-plex-token": key, accept: "application/json" };
  const list = async (path, more) =>
    (await ask("Plex", new URL(path, address), { headers: { ...headers, ...more } })).MediaContainer.Metadata ?? [];
  const read = (its) => ({
    kind: { movie: "film", episode: "episode", album: "album", track: "song" }[its.type] ?? "other",
    title: its.type === "episode" ? its.grandparentTitle : its.title,
    by: its.type === "album" ? its.parentTitle : its.type === "track" ? its.grandparentTitle : null,
    year: its.year ?? null,
    season: its.parentIndex ?? null,
    episode: its.index ?? null,
    cover: (its.type === "episode" && its.grandparentThumb) || its.thumb || its.parentThumb || null,
  });
  return {
    async playing() {
      const one = (await list("/status/sessions")).find((its) => its.Player?.state !== "paused");
      return one ? read(one) : null;
    },
    async added() {
      // Films, episodes and albums are types of their own, and only one can be asked at a time.
      const kinds = await Promise.all([[1, 5], [4, 50], [9, 5]].map(([type, size]) =>
        list(`/library/all?type=${type}&sort=addedAt:desc`, { "x-plex-container-start": "0", "x-plex-container-size": String(size) })));
      return kinds.flat().sort((a, b) => b.addedAt - a.addedAt).map(read);
    },
    cover: (path, size) => fetch(
      new URL(`/photo/:/transcode?width=${size}&height=${size}&format=jpeg&url=${encodeURIComponent(path)}`, address), { headers }),
  };
}

// Navidrome and others that speak Subsonic. The password goes into the body, so that it stands in no address.
function navidrome({ address, user, password }) {
  if (!user.trim()) throw new Error("Navidrome needs your user name too: enter it in the settings");
  const post = (method, more) => [`${address.replace(/\/+$/, "")}/rest/${method}`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: String(new URLSearchParams({ u: user.trim(), p: password, v: "1.16.1", c: "inkberry", f: "json", ...more })),
  }];
  const say = async (method, more) => {
    const answer = (await ask("Navidrome", ...post(method, more)))["subsonic-response"];
    if (answer?.error?.code === 40) throw new Error("Navidrome refused the name or the password");
    if (answer?.status !== "ok") throw new Error(`Navidrome says: ${answer?.error?.message ?? "no answer"}`);
    return answer;
  };
  const read = (kind, its) => ({
    kind, title: its.title ?? its.name, by: its.artist ?? null, year: its.year ?? null, season: null, episode: null, cover: its.coverArt ?? null,
  });
  return {
    async playing() {
      // Without a state from the player, a song counts for ten minutes.
      const one = ((await say("getNowPlaying")).nowPlaying?.entry ?? [])
        .find((its) => its.minutesAgo < 10 && (its.state ?? "playing") === "playing");
      return one ? read("song", one) : null;
    },
    added: async () => ((await say("getAlbumList2", { type: "newest", size: "5" })).albumList2?.album ?? []).map((its) => read("album", its)),
    cover: (id, size) => fetch(...post("getCoverArt", { id, size: String(size) })),
  };
}
