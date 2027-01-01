# River level

How high a river stands at a gauge, whether it rises or falls, and the line of the last seven days as water. For gauges in Germany, England and the United States. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The level of the Rhine at Cologne in large digits with an arrow up, and below it a week of water](picture.png)

**This is no flood warning.** The levels come unchecked from the gauges and can be late or wrong. Listen to the authorities where you live.

## Install

On your phone, open **Plugins** on the pages of your panel, find River level under **More plugins** and press **Install**.

## What it asks

Every hour, only the service of the country that you choose:

- `www.pegelonline.wsv.de`, Germany: PEGELONLINE of the federal waterways, with the rivers on which ships go.
- `environment.data.gov.uk`, England: the Environment Agency.
- `api.waterdata.usgs.gov` and `api.water.noaa.gov`, the United States: the levels of the US Geological Survey, and the name and flood stage from the National Weather Service.

They learn your gauge and the internet address of your home.

## What you can set

- **Country:** Germany, England or the United States.
- **Gauge:** In Germany its name, such as `Köln` or `Dresden`, as on the [map of PEGELONLINE](https://www.pegelonline.wsv.de/gast/karte/standard_mini). In England its name, the town or its number, such as `Kingston`; the names stand on [Check for flooding](https://check-for-flooding.service.gov.uk/river-and-sea-levels). In the United States the number of the USGS, such as `01646500`, or the five letters of the Weather Service, such as `BRKM2`; both stand on [water.noaa.gov](https://water.noaa.gov/).

If a name fits several gauges, the phone lists them with their numbers: type one of these.

You can add the plugin several times, each with a gauge of its own. A button asks anew.

## What the values mean

The unit is the one of the gauge, because people there know its marks so: centimetres in Germany, metres in England, feet in the United States. A level counts from the zero of the gauge; it is not the depth of the river.

Beside it stands one level to compare with. When the water has reached it, this level gets a box, and in the look Colour the page is red. In the drawing it is a dashed line, if it is near enough.

| Country | What it is |
|---|---|
| Germany | mean high water: the mean of the highest levels of ten years. Not every gauge has it |
| England | the top of the usual range: the river was higher only 5% of the time |
| United States | the stage at which a minor flood begins, by the National Weather Service. Not every gauge has it |

"Rising" and "Falling" speak of the last three hours. Where the sea comes in, as in Hamburg or London, that is the tide.

## Licence

MIT, see [LICENSE](LICENSE). The data:

- [PEGELONLINE](https://www.pegelonline.wsv.de/) of the Wasserstraßen- und Schifffahrtsverwaltung des Bundes, under [DL-DE Zero 2.0](https://www.govdata.de/dl-de/zero-2-0)
- England: this uses Environment Agency flood and river level data from the real-time data API (Beta), under the [Open Government Licence 3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)
- [USGS](https://waterdata.usgs.gov/) and [NOAA](https://water.noaa.gov/), in the public domain
