# Air, sun and pollen

How good the air in your town is now, and the highest values of today: air, UV index and pollen. Each number has a word that says what it means. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The air of a town in one word with a scale of six steps, and four values of the day below it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Air, sun and pollen under **More plugins** and press **Install**.

## What it asks

- `geocoding-api.open-meteo.com`, the search of Open-Meteo: where the town that you type lies. It learns the town and the language of your panel.
- `air-quality-api.open-meteo.com`, the forecast of Open-Meteo: air, UV index and pollen of today and tomorrow. It learns where the town lies.

Both are asked every 3 hours and learn the internet address of your home. Open-Meteo is free for use that is not commercial.

## What the words mean

| Value | Words |
|---|---|
| Air in Europe, European index | good up to 20, fair up to 40, moderate up to 60, poor up to 80, very poor up to 100, then extremely poor |
| Air elsewhere, index of the US EPA | good up to 50, moderate up to 100, bad for sensitive people up to 150, unhealthy up to 200, very unhealthy up to 300, then hazardous |
| UV index | low up to 2, moderate up to 5, high up to 7, very high up to 10, then extreme |
| Pollen of grasses and ragweed, grains in a cubic metre | moderate from 3, high from 50 |
| Pollen of alder, birch, mugwort and olive | moderate from 10, high from 100 |

The limits for pollen are those of the [European Environment Agency](https://climate-adapt.eea.europa.eu/en/observatory/publications-data/analysis-data/cams-ground-level-pollen-forecast). Pollen is known only for Europe; elsewhere it is left out. All values are calculated for an area of some kilometres and not measured in your street. They are no medical advice.

## What you can set

- **Town:** such as `Berlin`. If there are several with this name, add the region or the country after a comma, as in `Portland, Oregon`.

You can add it several times, each with a town of its own. A button fetches the values anew.

## Licence

MIT, see [LICENSE](LICENSE). The values are from [Open-Meteo.com](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), made from the forecasts of the Copernicus Atmosphere Monitoring Service (CAMS European air quality forecasts, ENSEMBLE data, and CAMS global forecasts). The towns are from [GeoNames](https://www.geonames.org/).
