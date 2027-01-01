export async function load({ settings }) {
  const answer = await fetch(settings.address, { headers: { accept: "image/jpeg, image/png" } });
  if (!answer.ok) throw new Error(`the address answered ${answer.status}`);
  try {
    return { picture: await answer.picture() };
  } catch {
    const type = (answer.headers.get("content-type") ?? "").split(";")[0];
    if (type === "text/html") throw new Error("this is a web page and not a picture: take the address of the picture itself");
    throw new Error(`this is no JPEG or PNG${type ? `, but ${type}` : ""}`);
  }
}
