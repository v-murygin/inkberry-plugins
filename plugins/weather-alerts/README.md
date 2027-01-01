# Weather warnings

The official weather warnings for your town, the worst one in large letters with its time. While there is none, the page is calm and says so. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A flood warning for a town in California with its time and how severe it is, and two other warnings below it](picture.png)

**It is no replacement for official alarms.** A warning can come late or not at all, the panel can be off, and a new picture takes a while. Keep a radio, a siren or a warning app for what matters.

## Install

On your phone, open **Plugins** on the pages of your panel, find Weather warnings under **More plugins** and press **Install**.

## What it asks

- `geocoding-api.open-meteo.com`, the search of Open-Meteo: where a town that you type lies. It learns the town and the language of your panel. It is not asked for the town that is filled in.
- One weather service, by the country of the town:

| Country | Service | Address | It learns |
|---|---|---|---|
| USA and its territories | National Weather Service | `api.weather.gov` | where the town lies |
| Germany | Deutscher Wetterdienst, through Bright Sky | `api.brightsky.dev` | where the town lies |
| 37 other countries, most of them in Europe | MeteoAlarm, the service of the European weather services | `feeds.meteoalarm.org` | the country |

Both are asked every 15 minutes and learn the internet address of your home. None of them needs a key.

MeteoAlarm has warnings for Andorra, Austria, Belgium, Bosnia and Herzegovina, Bulgaria, Croatia, Cyprus, Czechia, Denmark, Estonia, Finland, France, Greece, Hungary, Iceland, Ireland, Israel, Italy, Latvia, Lithuania, Luxembourg, Malta, Moldova, Montenegro, the Netherlands, North Macedonia, Norway, Poland, Portugal, Romania, Serbia, Slovakia, Slovenia, Spain, Sweden, Ukraine and the United Kingdom. Its list for Switzerland is larger than a plugin may read, so Switzerland is missing. On a day with very many warnings this can happen to another country too; the page then says that it does not know.

## What it shows

- **The scale** has four steps: minor, moderate, severe, extreme. All three services use them. Yellow at MeteoAlarm is moderate, orange severe, red extreme.
- **The words** are those of the service if your panel speaks its language: English for the USA, English or German for Germany. Otherwise, and for MeteoAlarm always, the page says what the warning is about in your language.
- **The region** is the one in which your town lies. Near the border of two regions of MeteoAlarm it can be the neighbour. Warnings only for the sea are left out.
- **Without an answer for three hours** the page no longer says that there are no warnings, but that it does not know.

## What you can set

- **Town:** the town of your panel is filled in, with its coordinates. For another one replace all of it, such as `Berlin`. If there are several with this name, add the region or the country after a comma, as in `Portland, Oregon`.
- **Show the page also when there is no warning.** Switch it off, and the page appears only while a warning holds.

You can add it several times, each with a town of its own. A button asks anew.

## Licence

MIT, see [LICENSE](LICENSE).

- The warnings for the USA are from the [National Weather Service](https://www.weather.gov/), in the public domain. The page shows only a part of each.
- The warnings for Germany are from the [Deutscher Wetterdienst](https://www.dwd.de/), through [Bright Sky](https://brightsky.dev/). The page shows only a part of each.
- The other warnings are from [MeteoAlarm](https://meteoalarm.org/) and the weather services that take part in it, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Delays between this page and meteoalarm.org are possible; the latest warnings are there. The borders of its regions in `load.js` are simplified from its file [MeteoAlarm_Geocodes_2026_11_13.json](https://gitlab.com/meteoalarm-pm-group/documents).
- The towns are from [Open-Meteo.com](https://open-meteo.com/) and [GeoNames](https://www.geonames.org/) under CC BY 4.0.

The samples are real warnings of 1 January 2027, apart from the one for a tornado and the one without an answer, which are made up.
