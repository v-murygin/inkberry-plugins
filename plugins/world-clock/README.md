# World clock

Up to six cities: how many hours they are ahead of you or behind, whether people there are awake, and their weather. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![Four cities, each with its difference in hours, a strip of the day with its night, and the weather](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find World clock under **More plugins** and press **Install**.

## How to read it

- **The difference** is what the clocks there are ahead (+) or behind (−) yours: `+8 h`, or `+4:30` in Mumbai.
- **The hour** is the one that it is there now, such as `22:00–23:00`, with the day if it is another one than yours.
- **The strip** is your own day, from midnight to midnight. Its dark parts are the night in that city, from 22:00 to 7:00 there, and the mark is the hour that it is now. So you see at once when both of you are awake. They are left out where there is no room: on the smallest panels, and with many cities on a square one.

There are no minutes on purpose: an e-ink panel would flash for each of them. The page is drawn anew at each full hour, and everything on it stays true until the next one.

## What it asks

- `geocoding-api.open-meteo.com`, the search of Open-Meteo: where the cities lie. It learns their names and the language of your panel.
- `api.open-meteo.com`, the forecast of Open-Meteo: the clocks and the weather of the next 12 hours, for all cities at once.

Both are asked every 3 hours and learn the internet address of your home. Open-Meteo is free for use that is not commercial.

## What you can set

- **Cities:** up to six names with commas, such as `London, New York, Tokyo`. Of several towns with the same name it takes the largest, and it also knows most of them by their own names, such as `Roma` or `Warszawa`. For another one add the region or the country in brackets, as in `Portland (Oregon)`. A name that nobody knows stays in its row with "not found".

You can add it several times, each with cities of its own.

When the clocks change in spring or autumn, here or there, the difference can be wrong for up to 3 hours.

## Licence

MIT, see [LICENSE](LICENSE). The weather is from [Open-Meteo.com](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The cities are from [GeoNames](https://www.geonames.org/).
