# Surf

Is it worth getting the board out? The waves at your beach town now, with their period and direction, the wind and the temperature of the water, and below them the day with its best three hours. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The height of the waves in large digits, beside it period, direction, wind and water, and below the curve of the day with its best hours marked](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Surf under **More plugins** and press **Install**.

## What it asks

Every three hours, all of it from Open-Meteo:

- `geocoding-api.open-meteo.com`: where a town that you type lies. It learns the town and the language of your panel. It is not asked for the town that is filled in.
- `marine-api.open-meteo.com`: the waves and the water there. It learns where the town lies.
- `api.open-meteo.com`: the wind and the daylight there. It learns where the town lies.

It also learns the internet address of your home. It needs no key. Without one it is for private use: whoever earns money with it needs a contract with Open-Meteo.

## What you can set

- **Town:** the town of your panel is filled in, with its coordinates. For another one at the beach replace all of it, such as `Biarritz`. If there are several with this name, add the region or the country after a comma, as in `Newport, Oregon`. For a town without a sea the page says so.

You can add it several times, each with a beach of its own.

## How it finds the best hours

It takes three hours in a row by daylight. High waves with a long period count for more, and wind for less: 20 km/h halve what the waves are worth. Above 2.5 m higher waves count no more, and below 0.3 m there are no best hours. When those of today are over, it shows tomorrow, with the day beside it.

It does not know which way your beach looks, so not whether the wind comes from the land, nor the tide, the rocks or the currents. They are the best hours of that day and do not say that the sea is safe, or right for you.

The heights are those of a model of the open sea with a grid of some kilometres, and not of the breaking wave at the beach. In a bay or behind an island they can be far off. Do not navigate by them.

Units and clock follow those of your panel.

## Licence

MIT, see [LICENSE](LICENSE). The data is from [Open-Meteo.com](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), generated using E.U. Copernicus Marine Service Information and models of ECMWF, NOAA and DWD, with towns of [GeoNames](https://www.geonames.org/). The best hours are worked out by this plugin.

The samples are real answers. In `day` the clock is set to another hour of the same forecast.
