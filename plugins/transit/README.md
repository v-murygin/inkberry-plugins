# Public transport

The next trains, buses, trams and ferries from a stop, in all countries whose timetables [Transitous](https://transitous.org/) has. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The next departure in large letters with the two after it, and four more lines with their times](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Public transport under **More plugins** and press **Install**.

## What it asks

- `api.transitous.org`, a free service by volunteers: the stop that fits the name you type, and its next departures, every 10 minutes. It learns the name of the stop, the language of your panel and the internet address of your home.

The times are those that are expected, where the company gives them, and otherwise those of the timetable. A departure that is cancelled is struck through. The panel shows times and not minutes, because it is drawn anew only every 10 minutes. They are in the time zone of your panel.

## What you can set

- **Stop and town:** such as `Alexanderplatz, Berlin` or `Waterloo, London`. The panel shows the stop and the town that were found. If it is another one, write the name as it stands on the timetable.
- **Only these lines or directions:** nothing for all, or some with commas between them. `U5` is a line, `Pankow` a direction, and `U5 Hönow` a line in one direction. At a large station this finds only what leaves among the next 250 departures.

You can add it several times, each with a stop of its own. One button changes between the next departure and the list of lines, another one fetches the departures anew.

## Licence

MIT, see [LICENSE](LICENSE). The timetables come through [Transitous](https://transitous.org/) from [many sources](https://transitous.org/sources/), each with a licence of its own, and the places from [OpenStreetMap](https://www.openstreetmap.org/copyright). Transitous is not for commercial use, and lives on [donations](https://transitous.org/donate/).
