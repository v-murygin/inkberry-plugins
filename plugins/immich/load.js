// A random photo from an album, from the favourites or from all photos.
export async function load({ source, settings }) {
  if (source !== settings.every) return null;
  const name = settings.album.trim();
  const which = name
    ? { albumIds: [await album(settings, name)] }
    : { visibility: "timeline", ...(settings.photos === "favourites" && { isFavorite: true }) };
  const found = await ask(settings, "/api/search/random", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "IMAGE", size: 1, withExif: true, ...which }),
  });
  const [photo] = await found.json();
  if (!photo) throw new Error(name ? `the album "${name}" has no photos` : settings.photos === "favourites" ? "Immich has no favourites: mark some photos, or choose all photos" : "Immich has no photos");
  return {
    ...(settings.caption && caption(photo)),
    ...size(photo),
    picture: await preview(settings, photo.id),
  };
}

async function ask({ address, key }, path, { headers, ...options } = {}) {
  const answer = await fetch(new URL(path, address), { ...options, headers: { ...headers, "x-api-key": key } });
  if (answer.status === 401) throw new Error("Immich does not know this API key: make a new one in its account settings");
  if (answer.status === 403) throw new Error("the API key needs the permissions album.read, asset.read and asset.view");
  if (!answer.ok) throw new Error(`Immich answered ${answer.status}`);
  return answer;
}

async function album(settings, name) {
  const same = (album) => album.albumName.trim().toLowerCase() === name.toLowerCase();
  const own = await (await ask(settings, "/api/albums")).json();
  // Immich 2 lists the albums that others share with you only if it is asked for them.
  const found = own.find(same) ?? (await (await ask(settings, "/api/albums?shared=true")).json()).find(same);
  if (!found) throw new Error(`Immich has no album "${name}"`);
  return found.id;
}

// The preview has about 1440 pixels. The original can be too large, or a HEIC.
async function preview(settings, id) {
  const answer = await ask(settings, `/api/assets/${id}/thumbnail?size=preview`);
  try {
    return await answer.picture();
  } catch {
    throw new Error("the previews of Immich have to be JPEG: change it in its administration, under the image settings");
  }
}

function caption({ localDateTime, exifInfo }) {
  const { city, country } = exifInfo ?? {};
  return { date: localDateTime?.slice(0, 10), place: [city, country].filter(Boolean).join(", ") };
}

// Older versions tell only the size in the file, which may lie on its side.
function size({ width, height, exifInfo }) {
  if (width && height) return { width, height };
  const { exifImageWidth: wide, exifImageHeight: high, orientation } = exifInfo ?? {};
  if (!wide || !high) return { width: 4, height: 3 };
  return Number(orientation) >= 5 ? { width: high, height: wide } : { width: wide, height: high };
}
