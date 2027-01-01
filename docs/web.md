# Ask a web service

Most data need no code: a source with a `url` in `plugin.toml` is enough, as in [your first plugin](first-plugin.md). This page is for what a `url` cannot do.

| The service | Take |
|---|---|
| answers a plain GET, with or without a key in the address | `url` |
| wants its key in a header | `load` |
| wants a POST, or several requests in a row | `load` |
| has pictures that the page shall show | `load` |
| lies at an address that the user types as a whole, such as a feed | `load` |

`load` names a script. Its function `load` asks the service with `fetch`, and what it returns is the data of the source. [The reference](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md#scripts-that-ask) has all rules and limits. Such a plugin needs `inkberry = "0.2.0"` in its manifest, and does not run on the old Zero W.

- [Which language](#which-language)
- [A key in the address](#a-key-in-the-address)
- [In JavaScript](#in-javascript)
- [In Python](#in-python)
- [Try it](#try-it)
- [If something fails](#if-something-fails)

## Which language

1. **None, if a `url` is enough.** Everybody can see at a glance whom the plugin asks, nobody has to read a program before it gets into the store, and the old Zero W, which runs no scripts, is not left out. Many things need no script: the page itself can sort, filter, count and write dates.
2. **JavaScript for everything else.** It is quicker than Python here and takes less memory, and more of the language is there. With `Promise.all` it starts again only once for several requests, and a script in Python once for each.
3. **Python only if the service wants each request signed,** as with HMAC. It has `hmac` and `hashlib`, and JavaScript has nothing like them here. But it is a beta with [a part of the language](#in-python) and without packages, so a script that runs on your computer may not run on the panel.

Other languages are not there. For a plugin that is only for you, take the one of the two that you like.

## A key in the address

A key, a token or a password is a setting of the type `secret`. If the service takes it in the address, you need no script:

```toml
[[settings]]
key = "key"
label = "Key from api.example.com"
type = "secret"

[[sources]]
name = "news"
url = "https://api.example.com/latest?key={{key}}"
format = "json"
every = "1h"
```

Each user gets a key of their own from the service and types it on the phone. Never write yours into a file of the plugin: everybody who installs it could read it there.

## In JavaScript

Five small plugins, each complete but for its sample, which [`inkberry load`](#try-it) records. To keep them short, their words stand in the page. In a plugin for others they belong in [`locales/`](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md#texts-in-several-languages).

Two things are different from a script in a browser:

- **The script runs again from the start for each answer that it waits for,** with all answers so far. No request is sent twice for that. So keep nothing between two runs, and ask with `Promise.all` what does not depend on each other: then it runs less often.
- **It reaches only the hosts in `sites`** and the addresses that the user has typed.

### A key in a header

How many asteroids pass the Earth today. The page sees what `load` returns as `data.asteroids`.

**`asteroids/plugin.toml`**

```toml
id = "asteroids"
api = 1
inkberry = "0.2.0"
name = "Asteroids"
about = "How many asteroids pass the Earth today."
looks = ["calendar", "colour", "board"]
update = "1h"
sites = ["api.nasa.gov"]

[credit]
name = "NASA, Near Earth Object Web Service"
url = "https://api.nasa.gov/"

[[settings]]
key = "key"
label = "Key from api.nasa.gov"
type = "secret"

[[sources]]
name = "asteroids"
load = "load.js"
every = "6h"
```

**`asteroids/load.js`**

```js
export async function load({ settings }) {
  const answer = await fetch("https://api.nasa.gov/neo/rest/v1/feed/today?detailed=false", {
    headers: { "x-api-key": settings.key },
  });
  if (!answer.ok) throw new Error(`NASA answered ${answer.status}`);
  const { element_count } = await answer.json();
  return { count: element_count };
}
```

**`asteroids/template.html`**

```html
{%- if data.asteroids -%}
<!doctype html>
<html>
<head><style>{% include "parts.css" %}</style></head>
<body>
<header class="header"><b>Asteroids</b><span>{{ now|date("short") }}</span></header>
<div class="number">{{ data.asteroids.count }}</div>
<div class="headline">pass the Earth today</div>
</body>
</html>
{%- endif -%}
```

### Several requests in a row

How clean the air is in a town. With `prefill` the phone proposes the town of the panel, such as `Portland, US (45.52, -122.68)`, and the script takes its coordinates. For a town that somebody has typed, the first request finds the place and the second one asks for its air. The search also gives countries and parks, so the script takes the largest town. It knows a town only by its names in one language, `en` if none is asked: how to find "Roma" and "Warszawa" as well stands in the function `largest` of [Pollen](../plugins/pollen/load.js).

**`air/plugin.toml`**

```toml
id = "air"
api = 1
inkberry = "0.2.1"
name = "Air"
about = "How clean the air is in a town."
looks = ["calendar", "colour", "board"]
update = "1h"
sites = ["geocoding-api.open-meteo.com", "air-quality-api.open-meteo.com"]

[credit]
name = "Open-Meteo"
url = "https://open-meteo.com/"

[[settings]]
key = "town"
label = "Town"
type = "text"
default = ""
prefill = "place"

[[sources]]
name = "quality"
load = "load.js"
every = "1h"
```

**`air/load.js`**

```js
export async function load({ settings }) {
  const { name, latitude, longitude } = proposed(settings.town) ?? (await find(settings.town));

  const air = new URL("https://air-quality-api.open-meteo.com/v1/air-quality");
  air.search = new URLSearchParams({ latitude, longitude, current: "european_aqi" });
  const { current } = await ask(air);
  return { town: name, index: current.european_aqi };
}

// "Portland, US (45.52, -122.68)", as the phone proposes it. Many towns share a name, so the numbers decide.
function proposed(town) {
  const [, name, latitude, longitude] = /^(.+?)(?:, [A-Z]{2})? \((-?[\d.]+), (-?[\d.]+)\)$/.exec(town) ?? [];
  return name && { name, latitude, longitude };
}

async function find(town) {
  const search = new URL("https://geocoding-api.open-meteo.com/v1/search?count=20");
  search.searchParams.set("name", town);
  const { results = [] } = await ask(search);
  const towns = results.filter((its) => its.feature_code?.startsWith("PPL"));
  if (!towns.length) throw new Error("no town has this name");
  return towns.sort((a, b) => (b.population ?? 0) - (a.population ?? 0))[0];
}

async function ask(url) {
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${url.host} answered ${answer.status}`);
  return answer.json();
}
```

The page is like the first one, with `data.quality` in its first line and this in its `<body>`:

```html
<header class="header"><b>{{ data.quality.town }}</b><span>{{ now|date("short") }}</span></header>
<div class="number">{{ data.quality.index }}</div>
<div class="headline">{{ "Good air" if data.quality.index <= 40 else "Moderate air" if data.quality.index <= 60 else "Bad air" }}</div>
```

### POST with JSON

When the next episode of a series comes, from a service with GraphQL.

**`episodes/plugin.toml`**

```toml
id = "episodes"
api = 1
inkberry = "0.2.0"
name = "Next episode"
about = "When the next episode of a series comes."
looks = ["calendar", "colour", "board"]
update = "6h"
sites = ["graphql.anilist.co"]

[credit]
name = "AniList"
url = "https://anilist.co/"

[[settings]]
key = "series"
label = "Name of the series"
type = "text"
default = "One Piece"

[[sources]]
name = "series"
load = "load.js"
every = "6h"
```

**`episodes/load.js`**

```js
const QUERY = `query ($name: String) {
  Media(search: $name, type: ANIME, sort: SEARCH_MATCH) {
    title { romaji }
    nextAiringEpisode { episode airingAt }
  }
}`;

export async function load({ settings }) {
  const answer = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { name: settings.series } }),
  });
  if (!answer.ok) throw new Error(`AniList answered ${answer.status}`);
  const { title, nextAiringEpisode: next } = (await answer.json()).data.Media;
  return {
    title: title.romaji,
    episode: next?.episode ?? null,
    time: next ? new Date(next.airingAt * 1000).toISOString() : null, // it comes in seconds since 1970
  };
}
```

The page is empty, and the plugin skipped, while no episode is known: it begins with `{%- if data.series.time -%}`. In its `<body>`:

```html
<header class="header"><b>{{ data.series.title }}</b><span>{{ now|date("short") }}</span></header>
<div class="number">{{ data.series.episode }}</div>
<div class="headline">{{ data.series.time|date("full") }}, {{ data.series.time|time }}</div>
```

### A picture

A painting from a museum with its title. `await file.picture()` gives a name for the picture, which goes into the data and from there into `<img src>`.

**`painting/plugin.toml`**

```toml
id = "painting"
api = 1
inkberry = "0.2.0"
name = "Painting"
about = "A work from the Metropolitan Museum of Art."
looks = ["calendar", "colour", "board"]
update = "1d"
sites = ["*.metmuseum.org"]

[credit]
name = "The Metropolitan Museum of Art"
url = "https://www.metmuseum.org/"

[[settings]]
key = "number"
label = "Number of the work"
type = "text"
default = "436535"

[[sources]]
name = "work"
load = "load.js"
every = "1d"
```

**`painting/load.js`**

```js
const WORKS = "https://collectionapi.metmuseum.org/public/collection/v1/objects/";

export async function load({ settings }) {
  const answer = await fetch(WORKS + encodeURIComponent(settings.number));
  if (!answer.ok) throw new Error(`the museum answered ${answer.status}`);
  const { title, artistDisplayName, primaryImageSmall } = await answer.json();
  if (!primaryImageSmall) return { title, artist: artistDisplayName, picture: null };
  const file = await fetch(primaryImageSmall);
  return { title, artist: artistDisplayName, picture: await file.picture() };
}
```

**`painting/template.html`**

```html
{%- if data.work.picture -%}
<!doctype html>
<html>
<head>
<style>
body { height: 100vh; display: flex; flex-direction: column; background: #fff; }
img { flex: 1; min-height: 0; width: 100%; object-fit: cover; }
p { margin: 0; padding: 1rem 1.6rem; font-size: 2.4rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
</head>
<body><img src="{{ data.work.picture }}"><p><b>{{ data.work.title }}</b>, {{ data.work.artist }}</p></body>
</html>
{%- endif -%}
```

`*.metmuseum.org` stands for every host below it. The museum leads from `images.metmuseum.org` to another host, and a redirect needs its host in `sites` too.

### An address at home

One value of the user's own Home Assistant. The address is a setting of the type `address`, so it needs no entry in `sites`, and it may be at home.

**`thermometer/plugin.toml`**

```toml
id = "thermometer"
api = 1
inkberry = "0.2.0"
name = "Thermometer"
about = "A value of your own Home Assistant."
looks = ["calendar", "colour", "board"]
update = "10m"

[[settings]]
key = "address"
label = "Address, such as http://homeassistant.local:8123"
type = "address"

[[settings]]
key = "token"
label = "Access token"
type = "secret"

[[settings]]
key = "sensor"
label = "Sensor"
type = "text"
default = "sensor.balcony"

[[sources]]
name = "sensor"
load = "load.js"
every = "10m"
```

**`thermometer/load.js`**

```js
export async function load({ settings }) {
  const answer = await fetch(new URL(`/api/states/${settings.sensor}`, settings.address), {
    headers: { authorization: `Bearer ${settings.token}` },
  });
  if (!answer.ok) throw new Error(`Home Assistant answered ${answer.status}`);
  const { state, attributes } = await answer.json();
  return { name: attributes.friendly_name, value: state, unit: attributes.unit_of_measurement };
}
```

The page is like the first one, with `data.sensor` in its first line and this in its `<body>`:

```html
<header class="header"><b>{{ data.sensor.name }}</b><span>{{ now|date("short") }}</span></header>
<div class="number">{{ data.sensor.value }}</div>
<div class="headline">{{ data.sensor.unit }}</div>
```

**A device with a certificate of its own.** Proxmox, a NAS and many others make the certificate for `https` themselves. If the address is a private one or a name for home, such as `nas` or `nas.local`, the page of the plugin on the phone shows the fingerprint of the certificate. The user compares it with the one that the device shows, and trusts this one device with a button. Until then the device gets nothing, no key either, and your script does not go on. So there is nothing to write for it: only say in the label that the address begins with `https://`, as [proxmox](../plugins/proxmox/) does.

### Longer ones

- [picture-of-the-day](../plugins/picture-of-the-day/): from one of two services, with a picture from the network
- [feed](../plugins/feed/): news from any RSS or Atom feed, read without a parser for XML
- [home-assistant](../plugins/home-assistant/): several devices at once, with values that can be missing

## In Python

`load = "load.py"` takes a script in Python, for [a service that wants signed requests](#which-language). The rules are the same, also that the script runs again for each answer, and one plugin can have scripts in both languages.

The top stories of Hacker News: one request for the list, and one for each story.

**`stories/plugin.toml`**

```toml
id = "stories"
api = 1
inkberry = "0.2.0"
name = "Stories"
about = "The top stories of Hacker News with their points."
looks = ["calendar", "colour", "board"]
update = "1h"
sites = ["hacker-news.firebaseio.com"]

[credit]
name = "Hacker News"
url = "https://news.ycombinator.com/"

[[settings]]
key = "count"
label = "How many"
type = "text"
default = "5"

[[sources]]
name = "stories"
load = "load.py"
every = "1h"
```

**`stories/load.py`**

```python
SITE = "https://hacker-news.firebaseio.com/v0"


def load(ctx):
    top = fetch(f"{SITE}/topstories.json")
    if not top.ok:
        raise RuntimeError(f"the site answers with status {top.status}")
    stories = []
    for id in top.json()[: int(ctx["settings"]["count"])]:
        story = fetch(f"{SITE}/item/{id}.json").json()
        stories.append({"title": story["title"], "points": story.get("score", 0)})
    print(len(stories), "stories")
    return stories
```

The page is like the first one, with `data.stories` in its first line and this in its `<body>`:

```html
<header class="header"><b>Stories</b><span>{{ now|date("short") }}</span></header>
<section class="sheet">
{% for story in data.stories[:5] %}<div class="row"><b>{{ story.points }}</b><span>{{ story.title }}</span></div>
{% endfor %}</section>
```

What is different from the Python that you know:

- **`fetch` takes the place of `requests`,** which is not there, like every other package. It waits by itself, so `load` is a plain `def`, without `async` and `await`. `json=` or `data=` makes it a POST, and `params=` goes into the address.
- **An answer has `status`,** not `status_code`. If nobody answers, `fetch` raises an `OSError`.
- **`ctx` is a dict:** `ctx["settings"]["count"]`.
- **A part of the language and its library is missing,** such as exception classes of your own, `xml` and `zoneinfo`. [The reference](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md#in-python) has the list.

[sensors](../plugins/sensors/) is a longer one: it reads three kinds of devices at home, and signs its requests if a device wants a password.

## Try it

Give your key to the program in the environment, and not in a file or a command, where it would stay. The name is `INKBERRY_SECRET_` and the key of the setting in capitals, with `_` for `-`: `INKBERRY_SECRET_API_KEY` for `api-key`. This asks for it without showing it, and it is gone when you close the terminal:

```sh
read -rs INKBERRY_SECRET_KEY; export INKBERRY_SECRET_KEY     # paste the key, press Enter
```

Then ask the service once:

```sh
inkberry load asteroids                                      # shows each request and the data
inkberry load air --set town=Potsdam                         # with another setting
inkberry load asteroids --sample day                         # writes the data into samples/day.json instead
```

For a source with a script, `load` prints each request with its answer, then what the script wrote with `console.log` or `print`, then the data:

```
GET https://api.nasa.gov/neo/rest/v1/feed/today?detailed=false: 200, application/json, 5007 bytes
{
  "asteroids": {
    "count": 4
  }
}
```

- For a source with a `url` it prints only the data, or why there are none.
- The settings are those of the sample that `--sample` names, if there is one, otherwise those of the first. `--set` changes them. An address has to be complete there: `--set address=http://homeassistant.local:8123`.
- `--sample` keeps what else is in a sample of that name. Pictures are written beside it as PNG files, which together have at most as many pixels as a panel of 800×480. **Look through the sample before others get it:** it holds your settings, among them the address of your device, your time zone and what the service said about you.
- A photo as PNG can have more than half of the 1 MB that a plugin may have. Save it as a JPEG, change the name in the sample, `"picture": "picture:day.jpg"`, and delete the PNG.
- The script gets the panel of 800×480 with colours, English and the time zone of your computer.
- For a device with a certificate of its own it tells the fingerprint, and the option to add if you trust it: `--trust 192.168.1.20:8006=AB:CD:…`.
- `inkberry load` refuses the addresses of the computer itself, as the board does. So a made-up server that takes the place of a device at home has to run on another device.

`inkberry dev asteroids` reads the same variables. Start it in the same terminal and set **Data** to **Live**.

`inkberry check` does not ask anybody. It draws your samples, looks whether each script can be read and has a function `load`, and names hosts that a script writes out and `sites` does not.

## If something fails

| Message | What to do |
|---|---|
| ``setting `key` is empty`` | set the variable for it, or `--set` for an address |
| ``example.com: not one of the plugin's `sites` `` | add the host to `sites`. After `a redirect to` it is the one to which the service leads |
| `a redirect to example.com, which must not get the body` | the service has moved. Write its new address into the script, and the host into `sites` |
| `only https is possible` | write `https://`. Only an address that the user types can have `http://` |
| `a device at home, whose address nobody has typed` | make a setting of the type `address` for it |
| ``the program itself sets the header `host` `` | leave this header out |
| `the answer is no JSON: "…"` | it shows how the answer begins. Look at the status first: `if (!answer.ok) throw …`. Often it is a page that names a mistake |
| `the answer is no JPEG or PNG` | other kinds, such as WebP, cannot be drawn. Many services have the picture as a JPEG too |
| `the picture is larger than 2 megapixels …` | it is an interlaced PNG or a very large progressive JPEG, which cannot be made smaller. Ask for a smaller one |
| ``hint: a script names example.com, and `sites` does not: …`` | `check` has found this host in the text of the script. Add it to `sites` if the script asks it. A link in a comment does no harm, but the hint stays |
| `ModuleNotFoundError: No module named 'requests'` | only [some modules](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md#in-python) of Python are there. `fetch` asks the web |
| `took longer than 5 s` | the script itself calculates too long. Waiting for answers does not count |

`throw new Error("…")`, in Python `raise ValueError("…")`, is right for everything that you did not expect. The panel then keeps the last good data and tries again, and the text stands on the phone among the details of the problem. If the last answer without success was a 401 or 403, the phone tells the user to look at the key. Never put a key into it.
