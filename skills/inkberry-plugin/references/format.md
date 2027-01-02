# Task: write a plugin for Inkberry

Inkberry is a dashboard for e-ink panels on a Raspberry Pi. A plugin is a folder with a manifest, a page in HTML and CSS, texts and sample data. Inkberry fetches the data, if need be as a short script of the plugin asks for them, fills in the page, draws one still picture from it, handles the buttons and makes the page on the phone where the user sets the plugin up. There is no browser and no page JavaScript.

This text is complete. Use only what it describes. Do not guess keys, filters, parts or commands. Tell the user if the wish cannot be fulfilled with it.

## How to work

1. **Clarify.** You need: what is the one fact to see first; where the data are, and whether the service wants a key; what the user wants to choose. Ask if something is missing. Never invent an address or the shape of an answer: fetch it once, read the documentation of the service, or ask the user for a real answer. Never ask for a key itself. One plain GET, also with a key in the address, is a source with `url`. For everything else, see [Scripts that ask](#scripts-that-ask).
2. **Write** all files; `inkberry new NAME` makes a first set. If you cannot write files yourself, give each file completely, with its path above it.
3. **Load,** if there are sources: `inkberry load NAME --sample day` asks the services once and writes the data into `samples/day.json`, see [Trying the data](#trying-the-data).
4. **Check:** `inkberry check NAME`. Repeat until it says `no problems` and gives no line with `hint:`. `--json` gives the same as JSON: `plugin`, `ok`, `pictures`, `problems` with `picture` and `text`, `hints`, and `home`. Read its lines `Home, SAMPLE, LANGUAGE: …`: that is what `summary.txt` gives.
5. **Render:** `inkberry render NAME --out pictures`. The files are called `NAME-SAMPLE-THEME-SIZE-COLOURS-LANGUAGE.png`, with `-VIEW` at the end if there are views.
6. **Look** at the pictures, at least for each theme: 800x480 in colour and English, 480x800 mono in the other language with the longest texts, and every view. If you cannot see pictures, ask the user to send them or to describe them. Ask yourself: Is the main fact the largest thing? Is anything cut, crowded, or lost in a large empty space? Is every text easy to read from two metres? Do both languages fit? `check` does not see small letters, grey, letters that touch the line above, or titles and labels that end in "…".
7. **Correct** and go back to 3, and to `load` only if the data were wrong. End when check has no problems **and** you have found nothing to improve in the pictures. Say plainly what you could not try, such as the live data or the buttons.
8. **For others:** `inkberry check NAME --publish` also names what the plugin lacks before other people can install it, see [For others](#for-others).

**12 hours and °F:** `check` and `render` draw only with 24 hours, °C and km/h. If the page has times, temperatures or units, write a file `list.toml` beside the folder NAME, run `inkberry dev list.toml`, choose the sample under Data, and look at it at 800×480 and 480×800, or ask the user to. Delete the file afterwards. "10:45 PM" needs nearly twice the room of "22:45":

```toml
twelve_hours = true
imperial = true

[[screens]]
id = "mine"
plugin = "NAME"
```

The user tries it with `inkberry dev NAME` at <http://localhost:8080>: buttons, themes, languages, and live data with the switch Data. If 8080 is taken: `--port 8123`. The settings there are those of the sample. `dev` asks the sources again at each start and each switch to Live, and many free services allow only a few requests an hour. `inkberry COMMAND --help` lists the options of a command.

`NAME` is the path of the folder. In a copy of the source code, `inkberry` is `cargo run -p inkberry --`.

## The files

```
NAME/plugin.toml            required
NAME/template.html          required, the page
NAME/samples/*.json         at least one: recorded data
NAME/locales/en.json        English texts
NAME/locales/ru.json        Russian texts; any other language in the same way, by its code: de, pt-BR, zh-Hans
NAME/summary.txt            optional, one or two lines for Home, the overview
NAME/themes/THEME.html      optional, takes the place of template.html in one theme
NAME/main.js                optional, a script that calculates or remembers; or main.py
NAME/load.js                optional, a script that asks a web service; or load.py
```

The name of the folder is the id. Names of plugins, settings, options, sources, views and actions have 1 to 32 characters of `a-z`, `0-9`, `-`, `_`. Not allowed as a plugin: `today`, `weather`, `calendar`, `photos`, `tasks`, `note`, `home`, `notice`. Other files are not read, apart from pictures that a sample names, and nothing in the folder may be a link to a file elsewhere.

At most: 100 files and 1 MB for the whole plugin, 256 KB for one text file, 32 KB for `plugin.toml` with 50 settings and 100 options for each, 64 KB for the texts of one language, 4 KB for `summary.txt`.

## plugin.toml

Every key there is. An unknown one is an error.

```toml
# Lines without a table come first, before any [table].
id = "example"            # required, the name of the folder
api = 1                   # required, the number of this format; 0 in older plugins means the same
name = "t:name"           # required, at most 40 letters; "t:key" is a text from locales/, anything else is the text itself
about = "t:about"         # wanted: one sentence that says what it shows, at most 160 letters
another = "t:another"     # optional: the name that is proposed for a second one, like "Other rates"
category = "news"         # for others: exactly one of calendar, weather, news, work, finance, travel, sport,
                          # entertainment, photos, home (smart home), other; without it, other
version = "1.0.0"         # for others: three numbers; an update is offered only for a higher one
author = "Mila Brandt"    # for others: who made it, one line, at most 40 letters
licence = "MIT"           # for others: its short name, as at spdx.org, at most 40 letters; the text is in a file LICENSE
# homepage = "https://…"  # optional: a page about the plugin, if there is a better one than its repository
# inkberry = "0.2.1"      # the oldest Inkberry that can use it; "0.2.1" is required with prefill, help, needs = { … } and "air" in uses, "0.2.0" with sites, load, and settings of the type secret or address
looks = ["calendar", "colour", "board"]  # wanted: the themes that it is made for; all three if the page is made of the parts
update = "1h"             # required; draws again in steps from midnight; 1m to 7d, units m, h, d
uses = ["weather"]        # optional shared data: "weather", "air" (only with "weather"), "calendars", "place", "photos"; name only what the page needs
# labels = false          # optional: no line with button labels, for a page that is one picture
# photos = { every = "every", profile = "profile" }  # optional, with "photos": settings of the type choice that steer them,
                          # out of never, 1h, 3h, 1d and out of smooth, grainy, pale, natural
views = ["days", "hours"] # optional; the first one is shown first
later = { view = "hours", from = "18:00" }  # optional: from then until midnight this view comes first
                          # setting = "evening" in it: only while this setting, a bool, is true
script = "main.js"        # optional
sites = ["api.example.com"]  # only with load below: the hosts that its scripts may ask, at most 20; "*.example.com" is every
                          # host below it, but not itself; "api.example.com:8443" another port; no https://, no path, none at home

[credit]                  # wanted with [[sources]]: whom the licence of the data wants to be named
name = "Example"          # required in it
url = "https://example.com/"  # required in it, https only
licence = "CC BY 4.0"     # optional, like licence_url = "https://…"

[[settings]]              # what the user can choose
key = "city"              # required
label = "t:label.city"    # wanted; without it the user reads the key
type = "text"             # required: "text", "bool", "choice", "date", "calendar", "secret" (a key or password)
                          # or "address" (a whole address that the user types); there is no number
default = "Berlin"        # required, of that type, but never for a secret or an address; always [] for a calendar; never "t:…", because it is not translated
# prefill = "place"       # optional, for a text with default = "" and without needs = "color": the form proposes the town of the panel
# options = ["a", "b"]    # required for a choice only; their names are the texts KEY.OPTION
# pictures = true         # optional, for a choice only: the user sees each option as a picture of the page
# needs = { service = ["a", "b"] }  # optional: shown only while the choice `service` is one of these; for a box [true] or [false]
# needs = "color"         # or this: only for panels with colours; not for a secret, an address or a prefill
# optional = true         # only for a secret or an address: the plugin has something to show without it
# help = { cost = "t:help.cost", link = "https://example.com/keys", steps = ["t:help.step1", "t:help.step2"] }  # only for a secret or an address

[[sources]]               # what Inkberry fetches, at most eight
name = "rates"            # required; the page sees data.rates; not weather, air, calendars, photos, place
url = "https://api.example.com/latest?in={{city}}"  # {{key}} is a setting, escaped for you
format = "json"           # required: "json", "text", or "calendar" for an iCal file
every = "6h"              # required, a time as in update
# load = "load.js"        # in the place of url and format: a script that asks

[[input]]                 # optional, at most one: what people write on the phone; it lies in state.KEY
key = "message"           # required
type = "text"             # required: "text" or "list"
label = "t:message"       # required
# takes_over = "at_once"  # optional, for a text only: a setting of the type bool; while it is on, a new text has the panel at once, for an hour

[[action]]                # for the buttons, the most important first
id = "switch"             # required
label = "t:views"         # required
does = "switch-view"      # "switch-view", "next-page", "previous-page", "refresh", "clear" (removes the text of the input; repeat = false), or left out: then the script gets it
repeat = true             # required; false for what must not happen twice
```

- `switch-view` needs two views or more. Its label `t:views` stands for the text `views.NAME` of the view that comes next. On the phone, the same texts name the views where the user chooses the first one.
- `next-page` and `previous-page` turn the pages of `paged`, see below.
- `[credit]`, `[[settings]]`, `[[sources]]`, `[[input]]` and `[[action]]` can all be left out.
- A setting of the type `date` is a day like `"2027-06-19"`, or `""` while none is chosen: test `{% if settings.day %}`. The phone shows a calendar for it.
- Many panels have no buttons, and most others show one or two actions. In the pictures button A is Inkberry's own, and your actions begin at B. The page must make sense without them. Never write the name of a button into the page. A label has room for about 15 letters.
- **AI assistants set plugins too,** for people who ask them to. They see only the English texts, one by one, and not the page on the phone. So each text has to be clear alone: `about` says what the plugin shows; the label of a text names its form with an example, such as "Airport code, such as OSL or FRA"; the label of a second device says so, "Room of the second sensor" and not "Its room"; the label of a button says what it does. There is nothing else to do for them.
- A setting of the type `secret` can stand in a `url` after the host: `https://api.example.com/latest?key={{key}}`. The page, `run` and `summary.txt` never see it, and the phone shows only whether there is one. An `address` cannot stand in a `url`: only a script can ask it. Without a secret or an address that is not `optional`, or a text with `prefill`, the plugin does not appear, and the phone leads the user to it. An optional one is an empty text then.
- **`needs`:** if only some choices want a setting, give it `needs`, so that the form on the phone asks for nothing superfluous, and do not write "only for X" into its label. The named setting is a choice or a box of the same plugin and has no `needs` itself. What is hidden keeps its value and still comes to the page and the scripts, so look at the choice first. Only saved secrets go, also hidden ones, when the user changes the host of an address. Such a setting cannot stand in a `url`: take `load`. A hidden secret, address or `prefill` is never missing, and a shown one is, so do not mark it `optional` only because another service needs none. If each service has a key of its own, give each a setting of its own, such as `openai-key` and `gemini-key`: otherwise the key for one goes to the other after a change.
- **`help`** stands above the field and tells how to get a key. Give every key of a web service one. `cost` is one line: what it costs, and whether the plugin works without it. `link` is the page on which the key is made, `https://` only: the phone makes a button of it that names the site. `steps` are up to 4 short ones, without numbers, folded away. Each part can be left out. All are plain text with up to 160 letters, without HTML and links. Take the steps from the page of the service itself, and leave out what you could not check.
- Addresses in `url`: `https://`. `http://` only for a device at home: a private address such as `192.168.1.20`, a name without a dot, or one that ends in `.local`, `.lan`, `.home`, `.home.arpa` or `.internal`. Only GET, no headers (a source with `load` can have them), 1 MiB, 20 seconds, at most 30,000 values in the answers to all sources together, where an object counts as ten. An address has at most 300 letters, only visible ones of ASCII; write others with `%`. The answer must say that it is JSON or text. Only settings can stand in an address, and `{{panel.language}}` and `{{panel.units}}`: no date, no place, and no setting of the type `calendar`. While such a setting is empty, the plugin does not appear, and the page leads the user to it: give it a `default` if there is a good one.
- The host of an address is written out, in `a-z`, `0-9`, `.` and `-`, or it is one setting as a whole: `http://{{host}}/x` or `http://{{host}}:8080/x`. That setting is a `text` with `default = ""` and without `needs`, because only the user may name a device at home. Give an example in its label. A redirect leads only to hosts that also stand in a source, and never from `https` to `http`.
- The user can add the plugin more than once, each with settings of its own. The page on the phone comes from the manifest: write nothing for it. Problems, such as a source that does not answer, are told there by Inkberry: write no page for them either.
- With `"weather"` or `"place"` in `uses` that page also offers a place, and with `"weather"` units: write no settings for them. `degrees` and `speed` follow the units. Without a place, or a calendar for `"calendars"`, the plugin does not appear until the user has given it, and the page says so.
- With `[[input]]` of the type `text`: `state.KEY.text`, at most 160 characters, and `state.KEY.sent`. Of the type `list`: `state.KEY` is a list of `{ id, text, done }`, where `done` is a time or none, and a text has at most 80 characters. A script may change the same object; it finds a line by its `id`, never by its place. While nothing is written, the plugin does not appear.
- With `uses = ["photos"]`: the page shows the photo that is due with `<img src="photo">`. `data.photos` has `name`, `number`, `count`, `width`, `height`, `frame` and `fit`. `frame` is where the photo lies on the panel: `left`, `top`, `width` and `height` in pixels, for `position: absolute`; `left` and `top` can be below 0. `fit` is `"fill"`, `"whole"` or `{"hand": {"x", "y", "size"}}`, for a photo in a part of the page. `next-page` and `previous-page` go through the photos. A sample names its picture: `"photo": "wide.png"`, a file beside it.
- The page is drawn only after every source has answered once.
- `update` need not be shorter than the shortest `every`. Take the longest times that are still useful.

## samples/*.json

```json
{
  "now": "2026-12-30T09:15:00Z",
  "time_zone": "Europe/Berlin",
  "settings": { "city": "Berlin" },
  "data": { "rates": { "the answer": "as the source gives it" } },
  "state": {},
  "words": { "ru": { "a text in data": "the same in Russian" } }
}
```

`now`, `time_zone` and `data` are required. `data` has one entry for each source, or is `{}` without any, and for `weather`, `calendars` and `place` if they are used. Make one ordinary sample with the longest realistic texts and some missing values, and one that is empty. The user sees samples too, on the phone, as long as the plugin has no data: the one whose `settings` are most like the choice. So make one for each option that changes the page much, with data that suit it. `words` is optional: texts of `data` and `state` in other languages. Put nothing private into them. A picture that `load` fetches is a file beside the sample there: `"picture": "picture:day.jpg"`.

## template.html

MiniJinja, almost the same as Jinja2. The page sees `title` (what the user calls the plugin), `data`, `settings`, `state`, `result` (the `view` of the script), `view` (the name of the active view), `now`, `theme` (`"calendar"`, `"colour"`, `"board"`), and `panel`: `width`, `height`, `color` (true or false), and the settings of the panel: `language` (like `"pt-BR"`), `page_language` (the one in which this plugin appears), `units` (`"metric"` or `"imperial"`), `clock` (12 or 24), `place` (`name`, `latitude`, `longitude`, `time_zone`; can be missing, and is empty without `"place"` or `"weather"` in `uses`), `region` (like `"DE"`; can be missing), `time_zone`, `first_weekday` (1 is Monday). There is no other setting to read. The filters below already follow them.

**A page of only white space means "nothing to show"**, and the plugin is skipped. Wrap the page in an `{%- if … -%}` for that.

| Write | Get |
|---|---|
| `t("key")`, `t("a.b")`, `t("key", name="Ada")`, `t("key", count=3)` | a text; values take the place of `{{name}}` in it; `count`, a whole number, chooses the plural form |
| `x\|time` | 10:15, from a time with a zone like `2026-12-30T09:15:00Z`; with a clock of 12 hours 10:15 AM, 6 PM, or longer in other languages: leave room |
| `x\|date("full")` | Wednesday 30 December; also `"long"` (30 December), `"short"` (Wed 30 December), `"weekday"` (Wed), `"weekday_long"`, `"day"` (30), `"month"`, `"day_month"` (30 Dec), `"month_year"` (December 2026), `"long_year"` (30 December 2026), `"iso"` (2026-12-30); from such a time or from `2026-12-30` |
| `x\|days_until` | the whole days from today to a date or a time: 0 is today, below 0 is over; `none` for a missing or empty one |
| `x\|number(2)` | 1.07, with the comma or point of the language |
| `x\|degrees` | 7°, from Celsius; 45° for a user of °F |
| `x\|speed`, `x\|compass` | 19 km/h, from km/h, or 12 mph, and always one unit with `speed("kmh")`, `("mph")` or `("ms")`; W, from degrees |
| `list\|listed` | A, B: a list of texts as the language writes it |

- These filters write "–" for a missing value, except `days_until`. They refuse text: `"1.5"|float|number(1)`; `int` and `float` stop the page at a text that is no number. Only a script can read seconds since 1970 or add days to a date other than today.
- A countdown: `{% set days = settings.day|days_until %}{% if days is number and days >= 0 %}…{{ t("days", count=days) }}`.
- `time` refuses a time without a zone, like `2026-12-30T09:15`. If it is UTC, write `(x ~ "Z")|time`; if it is already the local time of the user, let a script give `new Date(x).toISOString()`, or without a script write `x[11:16]`, which keeps 24 hours for everybody. If only the day of a time is certain, cut the rest off, or the zone can move it: `x[:10]|date("full")`. `now` is a text in UTC, `2026-12-30T09:15:00Z`: compare it with `<` or `>=`, and only with times written in the same way.
- Available filters: `abs batch bool capitalize chain default first float format groupby int items join last length lines list lower map max min reject rejectattr replace reverse round select selectattr slice sort split string sum title trim unique upper zip`, and `|safe`, which is not for data from the network. Two lists side by side: `{% for a, b in x|zip(y) %}`. Functions besides `t`: `range`, `dict`, `namespace`, and `day`, `month` and `paged`:
- `day(n)`: the date n days from today, like `2026-12-31`; n can be negative. Such dates can be compared. `month(n)`: the month n months from this one, with `first`, a date, and `weeks`, lists of seven dates.
- `paged(list, 8)`: a page of a long list, with `rows`, `page` from 1, and `pages`. Only once in a template.
- **Follow what the user has chosen for the whole panel, and make no setting for it:** the language, 12 or 24 hours, °C or °F, the time zone, the first day of the week. The filters do it by themselves. So write times only with `time`, never with `x[11:16]` if the time has a zone, and never "AM", "°C" or "km/h" into the page or the texts. What no filter covers, such as a distance, asks `panel.units`.
- A choice that goes beyond the panel has "as the panel" as its default. For the wind: `type = "choice"`, `options = ["units", "kmh", "mph", "ms"]`, `default = "units"`, and in the page `x|speed(settings.KEY)`; `speed` knows the word `units`. For others: `{% set units = panel.units if settings.units == "panel" else settings.units %}`.
- Text is joined with `~`, lists with `+`. `//`, `%`, slices like `x[:3]`, and `{% macro %}` work as in Jinja2.
- The work of a template is limited: "the template does too much work". A loop over some thousand entries is fine, a loop within it is not. `summary.txt` may do a twenty-fifth of that: some hundred rounds.
- Values have no methods: `x|split(",")`, not `x.split(",")`; `x|items`, not `x.items()`. No `break`, `truncate`, `striptags`, `tojson`, `urlencode`.
- `data.a.b` fails if `data.a` is missing. Test `{% if data.a %}` first. A missing number: `{% if x is number %}`.
- For loops that keep a value: `{% set ns = namespace(sum=0) %}`, then `{% set ns.sum = ns.sum + 1 %}`. The condition in `{% for x in list if … %}` is decided for the whole list before the first round, so it cannot depend on such a value: put an `{% if %}` inside.

**Weather**, with `uses = ["weather"]`: `data.weather` has `place`, `credit` (must be shown), `now`, `hours` (up to 48, the first is now) and `days` (up to 7, the first is today). `now` and each hour: `time`, `code`, `is_day`, `temperature`, and perhaps `feels_like`, `humidity`, `wind_kmh`, `wind_from`, `rain_chance`, `rain_mm`. Each day: `date`, `code`, `high`, `low`, and perhaps `rain_chance`, `rain_mm`, `sunrise`, `sunset`. Filters: `data.weather|headline` ("Rain from 12:00 to 20:00"), `data.weather|icon_today`, `data.weather|low_tonight` (the lowest temperature of the coming night, `none` before sunset), `code|sky` ("Overcast"), `code|sky_icon(is_day)` (the name of an icon). The credit of the provider stands on the page on the phone by itself, too.

**Air and pollen**, with `uses = ["weather", "air"]`: `data.air` has `credit` (must be shown where the air is), `levels` (how many the index has), `hours` (up to 72, the first is now) and `days` (up to 3, the first is today). Each hour: `time`, `index`, `level` (1 is the best air), `word` (such as `good`, `moderate`, `poor`), and in µg/m³ `pm2_5`, `pm10`, `ozone`, `nitrogen_dioxide`. Each day: `date` and `pollen`, the worst first, each with `kind` (such as `birch`, `grass`), `grains` and `word` (`low`, `moderate`, `high`); an empty list means none, `none` that nobody knows, as everywhere outside Europe. If the air is missing, the page is drawn without `data.air`, so ask `{% if data.air %}`.

**Calendars**, with `uses = ["calendars"]`: the user has connected them for all plugins. Add a setting of the type `calendar`, here `calendar`, which is possible only with these `uses`, and begin with `{% set calendars = data.calendars|only(settings.calendar) %}`. It has `names`, `missing` (the names of those without current data: show them) and `events`: what is not over, sorted, repeats expanded, up to 100 days ahead. An event has `calendar`, `title` (can be empty), `location` or `none`, `first` and `last` (the days that it touches, `2026-12-30`), `start` and `end` (times with a zone, or `none`: all day). Filters: `event|event_day` ("Today", "Tomorrow", "Wed 30 Dec"), `event|event_time` ("09:00–10:00", "all day"), and `event|event_time(day(1))` on a page about tomorrow. Events of one day: `events|selectattr("first", "le", day(0))|selectattr("last", "ge", day(0))`. In a sample: `"calendars": {"names": ["Family"], "missing": [], "events": [{"calendar": "Family", "title": "Dentist", "location": null, "first": "2026-12-30", "last": "2026-12-30", "start": "2026-12-30T10:00:00Z", "end": "2026-12-30T10:45:00Z"}]}`, always with all these keys. A source with `format = "calendar"` is a list of such events, without `only`.

**Place**, with `uses = ["place"]`: `data.place.name`, `latitude`, `longitude`, `time_zone`.

## Parts and themes

The user chooses one of the looks that the manifest names. A page made of these parts is right in all three: `calendar` (white paper, coloured header, ruled lines), `colour` (the page is a field of strong colour, `.sheet` on it is white), `board` (black, narrow letters).

```html
{%- from "parts.html" import icon -%}
<!doctype html>
<html>
<head>
<style>
{% include "parts.css" %}
/* your own rules come after it */
</style>
</head>
<body>
<header class="header"><b>Title</b><span>right side</span></header>
<div class="number">7°</div>
<div class="headline">The answer in words</div>
<div class="facts"><div>Wind<b>19 km/h</b></div><div>Humidity<b>82%</b></div></div>
<section class="sheet">
  <div class="row on"><b>10:00</b><span>Text that is cut if it is long</span><em>note</em></div>
  <div class="row"><b>18:30</b><span>Another line</span></div>
</section>
</body>
</html>
```

The sheet can also hold tiles, things side by side, and a chart:

```html
<section class="sheet">
  <div class="tiles">
    <div class="tile on">Name<b>3</b>unit</div>
    <div class="tile">Name<b>5</b>unit</div>
  </div>
  <div class="chart">
    <div><span style="--value: 55">55%</span><b>7°</b>12:00</div>
    <div><span style="--value: 20">20%</span><b>8°</b>15:00</div>
  </div>
</section>
```

- `body` is a flex column, one part under the other. Leave out what you do not need: at 800×480 all parts together have 45rem. With their margins they take about: `header` 5, `number` 13, `headline` 6 for each line, `facts` 7, a `row` 5, `tiles` 14, `chart` 13. So below a number and a headline there is room for tiles **or** a chart.
- `facts` are for short values such as "19 km/h": they are neither cut nor wrapped, so a name or a title runs off the page. Put those into the `span` of a `row`, which is cut with "…".
- A comma and letters such as y, g, J or д hang below the `number`. If it has them, give what follows `margin-top: 2.8rem`. Chinese signs and accents stand higher than digits: a `number` with words in it, such as a date, needs `margin-top: .25em` itself.
- The title in the `header` is cut with "…": beside a short date it has room for about 20 letters upright, 35 across.
- Larger tiles: set `font-size` on `.tile`, and `font-size` and `margin` on `.tile b`. Leave the `padding` of `.tile` as it is.
- `on` marks what matters now. `class="rain"` or `class="sun"` on `body` gives the page the colour of rain or sun. `--value` goes from 0 to 100.
- `{{ icon("rain") }}`: `sun`, `moon`, `partly`, `partly-night`, `cloud`, `fog`, `rain`, `snow`, `storm`. Any other symbol: draw an SVG.
- Letters: `number` 14 to 17rem, `headline` 3.4 to 5.6rem, `row` 2.6 to 3.6rem, depending on the theme.
- Colours: `var(--paper)` and `var(--ink)` for ground and text, `var(--field)` and `var(--on-field)` for the large area, `var(--mark)` and `var(--on-mark)` for what matters now, `var(--rain)`, `var(--sun)`, `var(--warm)`, `var(--cold)`. Set variables on `html` or `body`, never on `:root`. The space at the sides is `var(--side)`.
- A small difference for one theme: `{% if theme == "board" %}…{% endif %}` in the style.

## Sizes

The page must work at 800×480 **and** 480×800, in colour and in black and white; 1600×1200 is drawn as well. A line with button labels takes a sixteenth of the shorter side at the bottom; `panel.height` is without it.

- Use `rem` only: 1rem is 10 px at 800×480 and 480×800, and grows with the panel. So the page has 80 × 45 rem at 800×480 and 48 × 77 rem at 480×800.
- Any size between these can come: a mat in the frame covers a part of the panel, and the page gets the rest. `panel.width`, `panel.height`, `rem` and `vh` already count that way, so never write the size of a panel into the page.
- Upright: `panel.height >= panel.width` in the template, so that a square panel counts as upright too, `@media (max-aspect-ratio: 1/1)` in CSS.
- Rows that fill the height: `.row { flex: 1; max-height: 9rem; }`. Show up to 7 of them at 800×480 and 9 upright, fewer below a large number.
- Several lines of text, then "…": `display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-height: 1.3; overflow: hidden`; without the `line-height` the lower part of g and y is cut off. Long words: `overflow-wrap: anywhere`. One line that must fit: `white-space: nowrap; text-fit: shrink`.

## The drawing engine

**Works:** flexbox, grid, tables, lists, `position: absolute`, variables, `calc()`, `clamp()`, `@media`, `::before`, borders, rounded corners, gradients, `transform`, SVG inside the page, pictures as `data:` addresses in PNG, JPEG or SVG.

**Does not work:** `<script>`, animations, transitions, `writing-mode`, `columns`, web fonts, `@font-face`, `<link>`, pictures from the network or the folder except those of `load`, `foreignObject`, automatic hyphens.

**Characters:** Latin, Cyrillic, Greek, simplified Chinese and common signs such as ← → ↑ ↓ ° · – — … № €. No emoji, no Japanese, Korean, Arabic or Hebrew. In data they are left out or become "…"; in your own files use none.

**Colours:** only `#000`, `#fff`, `#ff0`, `#f00`, `#00f`, `#0f0`, or only black and white. All others become dots: use no grey, no shadow, no transparency.

## Design

1. The answer first: one large number or a short sentence. Then a few facts. Nothing twice.
2. Main fact at least 6rem, daily facts at least 2.4rem, nothing under 1.6rem.
3. White or yellow on blue, green, red and black; black on yellow and white. No meaning by colour alone.
4. A refresh takes 10 to 20 seconds and flashes. It happens only if the picture changes, so show no clock, no "updated at", no "5 minutes ago", nothing random. Round values that tremble.
5. All words come from `locales/`, never from the page. German, Russian and others are a third longer.
6. It must hold with the longest text, a word of 40 letters, a negative number, one entry, no entry and a missing value.

## locales/en.json, locales/ru.json and others

JSON with any nesting; `t("label.city")` reads `{"label": {"city": "City"}}`. All files have the same keys, apart from the plural forms: English, German, Dutch, Turkish `key_one`, `key_other`; Spanish, French, Italian, Portuguese also `key_many`; Russian, Polish `key_one`, `key_few`, `key_many`, `key_other`; Chinese only `key_other`. `check` names those that are missing. The user chooses the language for the whole panel, and each text comes from the first of these that has it: that language, the same language of another country, English, the others in the order of their codes. Dates and numbers follow the language in which the plugin appears. English is a must; write other languages only if you know them well. Every `t:` in the manifest, every option of a choice (`KEY.OPTION`) and every view named by `t:views` (`views.NAME`) needs a text.

## summary.txt

For Home, the overview: a template like the page, but its result is plain text. First line: the main fact, as short as possible. Second line: the rest. `data` can be empty here, so begin with an `if`. All filters and functions but `paged` work. It does not see `view`, `theme`, `result` or the size and colours in `panel`.

## main.js, only if the template cannot do it

```js
export function run(event, ctx) {
  // event: { type: "draw" } or { type: "action", id: "done", item: … }
  // ctx: data, settings, state, now, view, panel (as in the page)
  const state = { count: ctx.state.count ?? 0 };
  if (event.type === "action" && event.id === "more") state.count += 1;
  return { view: { count: state.count }, state, items: {} };
}
```

- `view` is `result` in the page. `state` is kept for the next time. `items` holds, for each action, the item that it means in this picture; it comes back as `event.item` when the button is pressed. All three are optional.
- `run` is not `async`. There is no `fetch`, `import`, `require`, `console`, `setTimeout`, `Intl` or `URL`. Data comes only from the sources, and no secret is in `ctx.settings`.
- The clock stands still at `ctx.now`, a text like `now` in the page; `new Date()` gives the same moment in the user's time zone. Format numbers and dates in the page, not here.
- Change `state` only after an action. Limits: 5 seconds, 16 MiB, 64 KB for `state`, 256 KB for all that it returns.
- `check` does not press actions: ask the user to try them with `inkberry dev`.

## Scripts that ask

A source with `load` in the place of `url` and `format`. Take it only for what a `url` cannot do: a header, a POST, several requests, a picture, an address that the user types as a whole. In `plugin.toml`, beside the rest:

```toml
inkberry = "0.2.0"
sites = ["api.example.com", "images.example.com"]

[[settings]]
key = "api-key"
label = "t:label.key"
type = "secret"

[[sources]]
name = "works"
load = "load.js"
every = "6h"
```

`load.js`, a search with POST and a key in a header, and then a picture:

```js
export async function load({ settings }) {
  const answer = await fetch("https://api.example.com/search", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${settings["api-key"]}` },
    body: JSON.stringify({ sort: "newest", limit: 1 }),
  });
  if (!answer.ok) throw new Error(`the service answered ${answer.status}`);
  const [work] = (await answer.json()).works;
  if (!work) return { title: null, picture: null };
  const file = await fetch(work.image);
  return { title: work.title, picture: file.ok ? await file.picture() : null };
}
```

In the page: `{% if data.works.picture %}<img src="{{ data.works.picture }}">{% endif %}`. What `load` returns is `data.NAME` of the source, here `data.works`. Return only what the page needs, and give times as `new Date(…).toISOString()`, for the filters.

- **`ctx`** has `source` (its name), `now`, `settings` (with secrets and addresses, without those of the type `calendar`) and `panel` (`width`, `height`, `color`, `language`, `units`, `region`, `time_zone`, `first_weekday`). It has no place, calendars, photos or `state`. If the service wants coordinates, take a text with `default = ""` and `prefill = "place"`: the form then proposes the town of the panel as `Portland, US (45.52, -122.68)`, with the country in two letters if it is known, and the user can type another one. Take the coordinates out of such a text and never look up its name, because many towns share one; only for what the user types otherwise, ask a service for its place first. Such a search also gives countries and parks, and many towns of one name: take the largest town.
- **The script runs again from the start for each answer that it waits for,** with all answers so far; no request is sent twice for that. So keep nothing between runs, ask the same each time, and put requests that do not depend on each other into `Promise.all`, or into `Promise.allSettled` if the page has something to show without one of them. The clock stands still, and `Math.random()` repeats itself.
- **Requests:** `fetch(url, { method, headers, body })`, where `body` is a text, bytes or `URLSearchParams`. The program sets `Host`, `Content-Length`, `Connection`, `Accept-Encoding` and the like itself, and refuses a request that has them.
- **The answer:** `ok`, `status`, `url`, `headers.get(name)`, and with `await` `text()`, `json()`, `arrayBuffer()`, `bytes()`, `picture()`. A status like 404 is no error: test `ok` and throw. `fetch` itself throws if nobody answers or the host is not allowed.
- **Also there:** `Headers`, `URL`, `URLSearchParams`, `TextEncoder`, `TextDecoder`, `btoa`, `atob`, `console.log`. **Not there:** `import`, `require`, `setTimeout`, `Intl`, `crypto`, `DOMParser`, `FormData`, `AbortController`, cookies. Read XML and HTML with regular expressions.
- **Whom it may ask:** the hosts of `sites`, with `https` only, and the host and port of each setting of the type `address`, which may be at home and there have `http`. A redirect must lead to one of these too, so name the host to which a service leads, often for pictures. Headers with a key do not go along to another host, and a request with a body is refused there: write the final address of a service into the script.
- **An address that the user types:** `fetch(new URL("/api/status", settings.address))` for a device, `fetch(settings.address)` for a feed. Give an example in its label. It needs no entry in `sites`. It is not hidden: a key belongs into a `secret`. When the user changes its host, the secrets are removed and have to be entered again. A device at home may have a certificate that it has made itself, if its address is a private one or a name for home such as `nas.local`: the page of the plugin shows the fingerprint, the user compares it and trusts this one device with a button. Until then nothing is sent and your script does not go on. Say in the label that such an address begins with `https://`. `inkberry load` takes the fingerprint with `--trust 192.168.1.20:8006=AB:CD:…` and tells it if it is missing.
- **Pictures:** only JPEG and PNG. `picture()` gives a name for `<img src>`; the program makes the picture smaller and draws it like a photo. Take a smaller version if the service has several: a large interlaced PNG or progressive JPEG is refused. If the page is mostly the picture: `body { height: 100vh; display: flex; flex-direction: column; background: #fff; } img { flex: 1; min-height: 0; width: 100%; object-fit: cover; }`, without `parts.css`.
- **At most:** 20 requests in 60 seconds, 20 seconds for each; 1 MiB for an answer, 4 MiB for all, 10 MiB for a picture, 20 MiB for all; 8 KB for the address of a request, 16 KB for its headers, 64 KB for its body; 5 seconds and 16 MiB for each run of the script, 15 seconds for all runs; 30,000 values in the data; 100 lines of 1000 letters from `console.log`.
- If `load` throws, the last good data stay and the phone names the problem. Never put a key into an error, `console.log` or the data. The program replaces a key that it finds there with "…", but not one that is cut or changed.

## Python instead of JavaScript

Only if the user prefers it, or if the service wants a signature or a hash, such as HMAC with SHA-256: `hmac` and `hashlib` are there, and JavaScript has nothing like them. `script = "main.py"` with `def run(event, ctx)`, or `load = "load.py"` with `def load(ctx)`; one plugin can mix both languages. Everything above holds, with these differences:

```python
def load(ctx):
    settings = ctx["settings"]
    answer = fetch("https://api.example.com/search", json={"sort": "newest", "limit": 1},
                   headers={"authorization": f"Bearer {settings['api-key']}"})
    if not answer.ok:
        raise ValueError(f"the service answered {answer.status}")
    works = answer.json()["works"]
    if not works:
        return {"title": None, "picture": None}
    file = fetch(works[0]["image"])
    return {"title": works[0]["title"], "picture": file.picture() if file.ok else None}
```

- `fetch(url, method=, headers=, params=, json=, data=)` waits by itself: no `async`, no `await`. `params` is a dict for the address. With `json` or `data` (a dict for a form, a text or bytes) it is a POST, unless `method` says otherwise. If nobody answers it raises `OSError`. Each request is one more run of the script.
- An answer has `ok`, `status` (not `status_code`), `url`, `text`, `content`, `headers`, `json()` and `picture()`. `ctx`, `event` and what the function returns are dicts.
- There are functions, classes, `@dataclass` without `asdict`, generators, `match`, f-strings, `with`, `try`, and the modules `base64`, `collections`, `csv`, `datetime`, `decimal`, `functools`, `hashlib`, `hmac`, `html.parser`, `itertools`, `json`, `math`, `random`, `re`, `statistics`, `time`, `urllib.parse`.
- There is no `requests` or other package, no `abc`, `calendar`, `contextlib`, `email`, `enum`, `secrets`, `uuid`, `xml`, `zoneinfo`, no exception class of your own, no file, process or environment variable, and no `fetch`, `.text` or `.json()` within a `key=` or a generator for `sum`, `any`, `join` and the like: put them into a list first.
- Give times as `datetime.now(timezone.utc).isoformat()`, with a zone. A `datetime` itself cannot be returned.
- In `main.py` there is no `fetch`, and nobody sees what `print` writes. In `load.py`, `inkberry load` shows it.
- Lines below `if __name__ == "__main__":` do not run here.
- Try it with `inkberry load`, never with the `python` of your computer, which has more.

## Trying the data

`inkberry load NAME` asks for real and prints the data, and before them each request of a script and what `console.log` or `print` wrote. `--set KEY=VALUE` changes a setting, an address with its `http://` or `https://`. `--sample day` writes data and pictures into `samples/` instead of printing them. The settings are those of the sample of that name, if there is one, otherwise those of the first.

The script gets a panel of 800×480 with colours and English. If the service answers in the language of the panel, look at the others in `inkberry dev` with **Data** on **Live**, and put their texts into `words` of the sample.

A key comes only from the environment, `INKBERRY_SECRET_` and the key of the setting in capitals with `_` for `-`: `INKBERRY_SECRET_API_KEY` for `api-key`. The user sets it, in a terminal that you do not read:

```sh
read -rs INKBERRY_SECRET_API_KEY; export INKBERRY_SECRET_API_KEY     # paste the key, press Enter
inkberry load NAME --sample day
```

`inkberry dev NAME`, started in the same terminal, uses it for live data. Never write a key into a file, a sample or a command.

Then look through the sample: take out private names and addresses, check that no part of a key is in it, and cut a long list down to what the page needs. Pictures are written as PNG, and a photo can take more than half of the 1 MB that the whole plugin may have: then save it as a JPEG, change its name in the sample and delete the PNG.

If it says ``not one of the plugin's `sites` ``, add that host to `sites`. If it says `the answer is no JSON` or `no JPEG or PNG`, look at the status and at the documentation of the service.

## For others

Skip this for a plugin that only the user will have. Others find it in the list "More plugins" on their phones, which is made from the store, the repository <https://github.com/v-murygin/inkberry-plugins> with each plugin in `plugins/ID/`. Or they install it by the link of its Git repository or as a ZIP file. They see before what it may do: every site and device that it asks, what it learns of the panel, whether it has a script, and with `load` that this can send on all settings. In the list this stands on the card, and one press installs the plugin. A device at home and an address that they type need a tick. Nobody declares that, Inkberry reads it from the manifest.

- `inkberry check NAME --publish` says `for others:` for what every plugin needs: `version`, `author`, an English name and `about`, a sample, and an id that no built-in plugin has. It says `for the list:` for what the store wants as well: `category`, `licence` with a file `LICENSE`, and `[credit]` with `[[sources]]`. `--json` has them as `lacks`, with `text` and `weight`.
- People can have only one plugin with an id. For the store, take one or two words that say what it shows, `exchange-rates`, and that no folder in `plugins/` there has. For a plugin that is given away only by its link, take one that nobody else will take: `rates-frankfurter`.
- `inkberry catalog picture NAME` draws the first sample, in the order of their names, in the look `calendar` as `picture.png`, 800x480 in colour and English. The store needs this file, with at most 100 KB, and a `README.md`.
- `inkberry catalog check plugins` checks all folders in a copy of the store, as its own check does: what `--publish` says, that the folder is called like the id, and that no file has letters that nobody sees.
- Raise `version` with every change that others shall get. Keep the `id` and the keys of the settings: what people have entered lies under them.
- A new version that asks for more, such as another site, is installed only after the user has allowed exactly that.
- Never put a key, a private address or somebody's calendar into a file of the plugin.
- `inkberry check LINK --publish` checks the repository as a board would fetch it.

## A complete example

The folder `news`: stories from Hacker News in two views. It passes `inkberry check`. For others it would also have a file `LICENSE`, a `README.md` and an id that is less likely to be taken.

**`news/plugin.toml`**

```toml
id = "news"
api = 1
version = "1.0.0"
name = "t:name"
about = "t:about"
another = "t:another"
author = "Mila Brandt"
licence = "MIT"
category = "news"
looks = ["calendar", "colour", "board"]
update = "1h"
views = ["top", "list"]

[credit]
name = "Hacker News, through Algolia"
url = "https://hn.algolia.com/"

[[settings]]
key = "kind"
label = "t:label.kind"
type = "choice"
options = ["front_page", "show_hn", "ask_hn"]
default = "front_page"

[[settings]]
key = "comments"
label = "t:label.comments"
type = "bool"
default = true

[[sources]]
name = "stories"
url = "https://hn.algolia.com/api/v1/search?tags={{kind}}&hitsPerPage=9"
format = "json"
every = "1h"

[[action]]
id = "switch"
label = "t:views"
does = "switch-view"
repeat = true

[[action]]
id = "refresh"
label = "t:refresh"
does = "refresh"
repeat = true
```

**`news/template.html`**

```html
{#- Two views: `top` shows one story in large letters, `list` shows several in rows. -#}
{%- set stories = data.stories.hits -%}
{%- set is_portrait = panel.height >= panel.width -%}
{%- if stories -%}
{%- set top = stories[0] -%}
<!doctype html>
<html>
<head>
<style>
{% include "parts.css" %}
.story { flex: 1; min-height: 0; }
.story div { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: {{ 8 if is_portrait else 4 }}; overflow: hidden; margin: 2rem var(--side) 0; font-size: 6rem; font-weight: 700; line-height: 1.1; overflow-wrap: anywhere; }
.facts { margin-bottom: 2rem; font-size: 2.6rem; }
.sheet { margin-top: 0; }
.row { flex: 1; max-height: 9rem; }
</style>
</head>
<body>
<header class="header"><b>{{ t("name") }}</b><span>{{ now|date("short") }}</span></header>
{%- if view == "list" %}
<section class="sheet">
  {%- for story in stories[:9 if is_portrait else 7] %}
  <div class="row"><b>{{ story.points|number(0) }}</b><span>{{ story.title }}</span>
    {%- if settings.comments and not is_portrait and story.num_comments is number %}<em>{{ t("comments", count=story.num_comments) }}</em>{% endif -%}
  </div>
  {%- endfor %}
</section>
{%- else %}
<section class="story"><div>{{ top.title }}</div></section>
<div class="facts">
  {% if top.points is number %}<div>{{ t("points", count=top.points) }}</div>{% endif %}
  {%- if settings.comments and top.num_comments is number %}<div>{{ t("comments", count=top.num_comments) }}</div>{% endif %}
</div>
{%- endif %}
</body>
</html>
{%- endif -%}
```

**`news/locales/en.json`**

```json
{
  "name": "Hacker News",
  "about": "What programmers read and discuss today.",
  "another": "Other stories",
  "views": { "top": "Top story", "list": "List" },
  "refresh": "Refresh",
  "points_one": "{{count}} point",
  "points_other": "{{count}} points",
  "comments_one": "{{count}} comment",
  "comments_other": "{{count}} comments",
  "label": { "kind": "Stories", "comments": "Show the number of comments" },
  "kind": { "front_page": "Front page", "show_hn": "Show HN", "ask_hn": "Ask HN" }
}
```

**`news/locales/ru.json`**

```json
{
  "name": "Hacker News",
  "about": "Что сегодня читают и обсуждают программисты.",
  "another": "Другие истории",
  "views": { "top": "Главное", "list": "Список" },
  "refresh": "Обновить",
  "points_one": "{{count}} балл",
  "points_few": "{{count}} балла",
  "points_many": "{{count}} баллов",
  "points_other": "{{count}} балла",
  "comments_one": "{{count}} комментарий",
  "comments_few": "{{count}} комментария",
  "comments_many": "{{count}} комментариев",
  "comments_other": "{{count}} комментария",
  "label": { "kind": "Истории", "comments": "Показывать число комментариев" },
  "kind": { "front_page": "Главная страница", "show_hn": "Show HN", "ask_hn": "Ask HN" }
}
```

**`news/samples/day.json`**

```json
{
  "now": "2026-12-29T17:20:00Z",
  "time_zone": "Europe/Berlin",
  "settings": { "kind": "front_page", "comments": true },
  "data": {
    "stories": {
      "hits": [
        { "title": "A small dashboard that runs for a year on one battery, and what we learned about sleep", "points": 1532, "num_comments": 761 },
        { "title": "Why old maps are wrong", "points": 412, "num_comments": 88 },
        { "title": "Show HN: I drew every bridge in my town", "points": 301, "num_comments": 1 },
        { "title": "The keyboard shortcut that nobody remembers adding", "points": 254, "num_comments": 140 },
        { "title": "Tea", "points": 1, "num_comments": 0 },
        { "title": "How long does paper last?", "points": 97, "num_comments": null }
      ]
    }
  }
}
```

**`news/samples/empty.json`**

```json
{
  "now": "2026-12-29T17:20:00Z",
  "time_zone": "Europe/Berlin",
  "data": { "stories": { "hits": [] } }
}
```

**`news/summary.txt`**

```jinja
{% set top = data.stories.hits|first if data.stories else none -%}
{% if top -%}
{{ t("points", count=top.points|default(0, true)) }}
{{ top.title }}
{%- endif %}
```
