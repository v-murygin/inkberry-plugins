# Tides

When the next high or low water comes in a town by the sea, how high it is, and the curve of today with all of them. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The time of the next low water in large digits, and below it the curve of the day with the time and height of each tide](picture.png)

**Not for navigation**, and not to decide whether a walk over the flats is safe. Ask the harbour or the official tables for that.

## Install

On your phone, open **Plugins** on the pages of your panel, find Tides under **More plugins** and press **Install**.

## What it asks

- `geocoding-api.open-meteo.com`, the search of Open-Meteo: where a town that you type lies. It learns the town and the language of your panel. It is not asked for the town that is filled in.
- `api.tidesandcurrents.noaa.gov`, the tides of the US agency NOAA: for a town in the United States, the nearest station within 25 miles and its predictions. It learns where the town lies.
- `marine-api.open-meteo.com`, the sea of Open-Meteo: for all other towns, the height of the sea for each hour. It learns where the town lies.

They are asked every 6 hours and learn the internet address of your home. Open-Meteo is free for use that is not commercial.

## How exact it is

- **In the United States** the page shows the official predictions of NOAA. Heights count from the mean lower low water, as on American charts. Lying across, the panel also names the station.
- **Elsewhere** the tides are calculated by a model of the sea with cells of some kilometres, wind and weather included. Heights count from the mean level of the sea, so low water is usually below 0. Compared with NOAA over a few days, the times were mostly within half an hour on open coasts such as Maine or San Francisco, and further off where tides are small or behind islands. In bays and rivers they can be wrong.
- Some seas, such as the Baltic, have hardly any tides. Then the page says so, as for a town that is not by the sea, or the panel shows the slow waves that the wind makes there.

The curve between high and low water is drawn, not calculated. The times are those of your panel, also for a town in another time zone.

## What you can set

- **Town by the sea:** the town of your panel is filled in, with its coordinates. For another one replace all of it, such as `Boston`. If there are several with this name, add the region or the country after a comma, as in `Portland, Maine`.

Heights are in metres or feet, as you have chosen units for the whole panel. You can add the plugin several times, each with a town of its own. A button asks anew.

## Licence

MIT, see [LICENSE](LICENSE). The tides of the United States are from [NOAA](https://tidesandcurrents.noaa.gov/), in the public domain. The others are from [Open-Meteo.com](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), generated using E.U. Copernicus Marine Service Information (SMOC of Météo-France). The towns are from [GeoNames](https://www.geonames.org/).
