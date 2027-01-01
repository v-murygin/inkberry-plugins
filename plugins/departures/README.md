# Departures in Norway

The next trains, buses, trams and boats from a stop in Norway, in real time. A plugin for [Inkberry](https://github.com/v-murygin/inkberry), and an example with a script in Python that asks twice: for the stop by its name, and then with a POST for what departs there.

![The next departure in large letters with its platform, and four more below it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Departures in Norway under **More plugins** and press **Install**.

## What it asks

- `api.entur.io`, the open data of Entur, which has the timetables of all public transport in Norway: the stop with the name that you type, and its next 40 departures, every 10 minutes. It learns the name of the stop and the internet address of your home.

The times are those that Entur expects, so a late train stands there with its new time.

## What you can set

- **Name of the stop:** as on a timetable, such as `Oslo S` or `Bergen busstasjon`. The panel shows the stop that was found. If it is another one, add the town.

You can add it several times, each with a stop of its own. A button fetches the departures anew.

## Licence

MIT, see [LICENSE](LICENSE). The data are from [Entur](https://www.entur.org/), under the [Norwegian Licence for Open Government Data](https://data.norge.no/nlod/en/2.0) (NLOD).
