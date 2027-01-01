# Your first plugin

From an empty folder to a page with exchange rates. You need a Mac or Linux, but no Raspberry Pi and no panel.

## Get the program

The download of a release is only for the boards, so build the program for your computer. You need [rustup](https://rustup.rs/) and a C compiler: `xcode-select --install` on a Mac, `sudo apt install build-essential` on Debian or Ubuntu. Then, which takes some minutes:

```sh
rustup toolchain install 1.101.0 --profile minimal
cargo +1.101.0 install --locked --git https://github.com/v-murygin/inkberry --tag v0.2.1 inkberry
```

From a copy of [the source code](https://github.com/v-murygin/inkberry), `cargo build -p inkberry` and `export PATH="$PWD/target/debug:$PATH"` do the same, the second in every terminal that you use for this. Windows has not been tried.

## Make the plugin

A plugin can begin in one of two places:

- **In a copy of this repository,** if others shall find it in the list on their phones. [Fork it](https://github.com/v-murygin/inkberry-plugins/fork), clone your fork and stand at its top. Each plugin is a folder in `plugins/`, so write `plugins/rates` wherever this page says `rates`.
- **In any folder of your own,** if it is only for you, or if you want to keep it in a repository of your own. It can still [get into the list](share.md#into-the-store) later.

Make the plugin:

```sh
inkberry new rates
inkberry dev rates     # runs until you press Ctrl-C
```

`new` makes a folder with a small plugin that works. The name of the folder is the id of the plugin: 1 to 32 of `a-z`, `0-9`, `-` and `_`. People can have only one plugin with an id, so for others take one that is not in [plugins/](../plugins/) yet. `dev` prints an address, <http://localhost:8080> unless you add `--port 8090`. Open it in a browser. It shows a virtual panel, and a file that you save is drawn again within about a second. Mistakes stand above the picture.

Now turn it into a page with exchange rates. Replace these four files; until you have saved the last one, the page names mistakes.

**`rates/plugin.toml`** says what the plugin needs:

```toml
id = "rates"
api = 1
name = "t:name"
about = "t:about"
another = "t:another"
looks = ["calendar", "colour", "board"]
update = "6h"

[[settings]]
key = "base"
label = "t:label.base"
type = "choice"
options = ["eur", "usd", "gbp"]
default = "eur"

[[settings]]
key = "quotes"
label = "t:label.quotes"
type = "text"
default = "USD,GBP,JPY,CHF"

[[sources]]
name = "rates"
url = "https://api.frankfurter.dev/v2/rates?base={{base}}&quotes={{quotes}}"
format = "json"
every = "6h"

[credit]
name = "Frankfurter"
url = "https://frankfurter.dev/"
```

**`rates/samples/example.json`** is a recorded answer, so that you can work without the network and always see the same:

```json
{
  "now": "2026-12-30T09:15:00Z",
  "time_zone": "Europe/Berlin",
  "settings": { "base": "eur", "quotes": "USD,GBP,JPY,CHF" },
  "data": {
    "rates": [
      { "date": "2026-12-30", "base": "EUR", "quote": "CHF", "rate": 0.92415 },
      { "date": "2026-12-30", "base": "EUR", "quote": "GBP", "rate": 0.83534 },
      { "date": "2026-12-30", "base": "EUR", "quote": "JPY", "rate": 173.69 },
      { "date": "2026-12-30", "base": "EUR", "quote": "USD", "rate": 1.0674 }
    ]
  }
}
```

**`rates/locales/en.json`** holds every word that people read:

```json
{
  "name": "Rates",
  "about": "What your money costs in other currencies.",
  "another": "Other rates",
  "answer": "{{quote}} for 1 {{base}}",
  "label": { "base": "One unit of", "quotes": "Costs in, with commas" },
  "base": { "eur": "Euro", "usd": "US dollar", "gbp": "Pound sterling" }
}
```

**`rates/template.html`** is the page:

```html
{#- The first currency that the user named is the main fact, the others are rows. -#}
{%- set main = settings.quotes[:3]|upper -%}
{%- set rates = data.rates|default([]) -%}
{%- set first = rates|selectattr("quote", "eq", main)|first|default(rates|first) -%}
{%- if first -%}
<!doctype html>
<html>
<head>
<style>
{% include "parts.css" %}
.number { font-size: 12rem; }
.headline { margin-top: 2.8rem; } /* room for the comma, which hangs below the number */
.row { flex: 1; max-height: 9rem; }
</style>
</head>
<body>
<header class="header"><b>{{ t("name") }}</b><span>{{ first.date|date("short") }}</span></header>
<div class="number">{{ first.rate|number(2) }}</div>
<div class="headline">{{ t("answer", quote=first.quote, base=first.base) }}</div>
<section class="sheet">
  {%- for rate in (rates|rejectattr("quote", "eq", first.quote)|list)[:4] %}
  <div class="row"><b>{{ rate.quote }}</b><span></span><b>{{ rate.rate|number(3) }}</b></div>
  {%- endfor %}
</section>
</body>
</html>
{%- endif -%}
```

In the browser, try the switches: the three themes, 480×800, black and white, another language. Set **Data** to **Live** to fetch the real rates. The settings are those of the sample: change them there to try others.

## Check it

Then let the program look for mistakes, in a second terminal or after Ctrl-C, and look at the pictures yourself:

```sh
inkberry check rates    # draws every picture and lists what is wrong
inkberry render rates   # writes the pictures to the folder pictures/
```

`check` ends with `rates: 18 pictures, no problems`: one sample in 3 themes, 3 sizes and 2 palettes. A plugin has as many for each of its samples, languages and views. One without `locales/` is drawn in all 11 languages of Inkberry, for its dates and numbers.

## If one address is not enough

This plugin has a source with a `url`, the simplest way to data. A service that wants a key in a header, a POST or several requests, or that has pictures for the page, is asked by a short script. [Ask a web service](web.md) has examples, and `inkberry load` tries one.

## See it as its user does

Try it on a virtual panel, together with the page on the phone that Inkberry makes from the manifest. Stop `dev` first, because both use port 8080. The settings are kept in a new folder `home`:

```sh
mkdir -p home/plugins
cp -R rates home/plugins/
inkberry run home --virtual     # runs until you press Ctrl-C
```

1. Open the panel, <http://localhost:8081>. It draws in three seconds, with `--slow` as long as a real one, and then shows a code of eight digits.
2. Open the pages in another window, <http://127.0.0.1:8080>, type the code and answer the questions of the setup.
3. Under **Plugins, You can add** press "Add" beside Rates, choose how it looks, and press "Add" again.
4. "Show it for 10 minutes" brings it to the panel.

A change in `rates` does not come here by itself: copy the folder again and restart. The list "More plugins" is missing here, because only the program of a release knows its address.

| Command | Options |
|---|---|
| `inkberry new <folder>` | |
| `inkberry dev <plugin or list.toml>` | `--port 8090` |
| `inkberry check <plugin>` | `--publish` to give it to others, `--json` for programs |
| `inkberry check <link>` | `--publish`; the same for a plugin on GitHub, GitLab or Codeberg |
| `inkberry load <plugin>` | asks its sources once and shows the data. `--set KEY=VALUE` for a setting, `--sample day` to write them into a sample |
| `inkberry render <plugin>` | `--theme board` for one theme, `--out folder` |
| `inkberry catalog picture <plugin>` | draws the first sample as `picture.png`, the picture for the list |
| `inkberry run <folder> --virtual` | `--port 9000`; the panel is one port higher. `--slow` for the time that a real panel takes |

`<plugin>` is the path of a folder, or the name of a built-in plugin such as `weather`. `check` ends with status 1 if it has found something.

## Design for e-ink

The panel hangs on a wall, takes 10 to 20 seconds for a picture and flashes meanwhile.

**Say it in one look**

- The answer first, in words or as one large number: "Rain from 12:00 to 20:00". Then what stands behind it. Say nothing twice.
- People read it from two metres. On a panel 480 px high: the main fact at least 6 rem (60 px), what one needs every day at least 2.4 rem, nothing under 1.6 rem.
- Few things, large. Two buttons and a second view are better than small print.

**Colours**

- Use only the pure ones, best by their meaning: `var(--mark)`, `var(--rain)` and [the others](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/themes.md#colours). A field of dots looks dirty.
- On the panel, blue and green are dark and white is a light grey. On blue, green, red and black write in white or yellow; on yellow and white in black.
- No meaning by colour alone: some panels have none, and some people cannot see it. Add a word, a sign or a place.
- No thin grey lines, shadows or transparency. Lines have at least 2 px.

**Refresh rarely**

- The panel refreshes only when the picture has changed. So show nothing that changes for no use: no clock, no seconds, no "updated at", no "5 minutes ago", no random quote each hour.
- Round what trembles: 7° and not 7.3°.
- Take the longest `update` and `every` that are still useful: `1h` for most things, `1d` for what belongs to a day. The makers of the panels ask for at least three minutes between two refreshes. It is also kind to the free services that you use.

**Try the ugly case first:** the longest title, a word of 40 letters, −12, 173.69, one entry, none, a missing value, a long language such as German or Russian.

## What check finds, and what it does not

| Message | What to do |
|---|---|
| `runs off the page by 40 px on the right` | shorter text, smaller size, `min-width: 0` on what may shrink |
| `ignored CSS: writing-mode` | the engine does not know it; find another way |
| `no character in the font: …` | leave the sign out or draw it; in data from the network it does no harm |
| `missing picture`, `missing font` | see [the engine](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md#what-the-drawing-engine-can-do) |
| `missing text: label.base` | add the key to `locales/en.json` |
| ``sample `day`: there is no setting `bse` `` | correct the name in the sample or in the manifest |
| ``setting `title`: a default is not translated, …`` | write the text itself, or leave it empty and let the page choose one with `t()` |
| ``looks: no theme is called `dark`, only …`` | take one of the three |
| ``themes/board.html: `looks` does not name `board` `` | add it to `looks`, or delete the layout that nobody can choose |
| `template.html, line 4: …` | a mistake in the template |
| `took longer than 5 s`, `needed too much memory`, `the template does too much work` | do less |
| ``source `rates`: the host is a setting, …`` | give this setting the type `text` and an empty `default`, and take `needs` away |
| ``load.js must export a function called `load` `` | write `export` in front of it. For Python it says ``load.py has no function called `load` `` |
| ``setting `key`: it has no default: a person types it`` | leave out `default` for a `secret` and an `address` |
| `` `sites` are for a source with `load`, and there is none `` | a source with a `url` needs no `sites`; leave them out |
| `samples/day.png: No such file or directory` | the sample names a picture that is not beside it |
| `this build cannot run scripts` | only in a copy of the source code, where `./verify lint` leaves such a program in `target/debug`: repeat `cargo build -p inkberry` |

Lines that begin with `hint:` are no mistakes: `check` still ends with success. They name what the page on the phone lacks: `about`, `looks`, a `[credit]` for data of your own sources, and names that the page will cut. They name a host that stands in a script and not in `sites`. They also name plural forms that a language needs and your texts do not have. With `--publish`, lines that begin with `for others:` and `for the list:` say what is missing before you can [give it to others](share.md#make-it-ready-for-others).

Lines that begin with `Home,` show what [summary.txt](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/themes.md#a-line-on-home) makes of each sample.

It does **not** notice texts that were cut with "…", parts that lie over each other, colours that become dots, letters that are too small, a text that exists in English only, or sources that do not answer: `inkberry load` tries those. So always look at the pictures of `render`, at least these: each theme at 800×480 in colour and at 480×800 in black and white, in every language that the plugin has.

## And then

[Try and share a plugin](share.md) says how it gets onto your own panel, and how others find it in the list.
