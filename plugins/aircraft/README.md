# Aircraft overhead

What is that up there? The aircraft nearest to your town: its type, where it comes from and where it goes, how high and how far away it is, and a map of all others within 40 km. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The type of the nearest aircraft in large letters with its route and height, and a round map with all aircraft around the town](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Aircraft overhead under **More plugins** and press **Install**.

## What it asks

Every 15 minutes:

- `geocoding-api.open-meteo.com`, the search of Open-Meteo: where a town that you type lies. It learns the town and the language of your panel. It is not asked for the town that is filled in.
- `api.adsb.lol`, adsb.lol, a network of volunteers with receivers: what flies around it. It learns where the town lies.
- `vrs-standing-data.adsb.lol`, a list of routes: from where and to where the nearest aircraft flies. It learns the number of the flight.

All of them learn the internet address of your home. adsb.lol needs no key and allows 500 questions a day from one address; each copy of this plugin asks about 100.

## What you can set

- **Town:** the town of your panel is filled in, with its coordinates. For another one replace all of it, such as `Berlin`. If there are several with this name, add the region or the country after a comma, as in `Portland, Oregon`. For a place that is not the middle of a town, type its latitude and longitude, such as `52.52, 13.41`. Then adsb.lol learns this place, so round it.

You can add it several times, each with a town of its own.

## What it shows

- It is the moment that stands at the top right, and not a film: after 15 minutes an aircraft is 200 km away. A button asks anew, and some seconds later you see what you hear.
- On the map north is on top, the cross is the middle of the town, the dashed ring is 20 km (12 miles) away and the outer one 40 km (25 miles). The large aircraft is the nearest.
- Aircraft on the ground are left out. While nothing flies within 40 km, as in some nights, the plugin does not appear.
- The route is what this flight number usually flies. If the aircraft is not on that way, or nobody knows it, as with private aircraft, the route is left out.
- Aircraft that send no position, such as many military ones, are missing, and so are those where no volunteer has a receiver.

Units follow those of your panel.

## Licence

MIT, see [LICENSE](LICENSE). The aircraft are from [adsb.lol](https://www.adsb.lol/) under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The routes are from the [standing data of Virtual Radar Server](https://github.com/vradarserver/standing-data) under CC0. The search for towns is by [Open-Meteo.com](https://open-meteo.com/) with data of [GeoNames](https://www.geonames.org/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The samples `long` and `unknown` are made up; `day` is a real moment over New York.
