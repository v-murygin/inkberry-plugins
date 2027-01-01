# Electricity price

The price of electricity on the exchange by the hour, for today and, from the early afternoon on, for tomorrow. Above the chart stand the cheapest three hours in a row that are still to come. A plugin for [Inkberry](https://github.com/v-murygin/inkberry), for a tariff whose price follows the exchange.

![The price of this hour, the cheapest three hours of today and tomorrow, and a column for each hour](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Electricity price under **More plugins** and press **Install**.

## What it asks

- `api.energy-charts.info`, the Energy-Charts of Fraunhofer ISE: the prices of your zone for today and tomorrow, every 2 hours. It learns the zone and the internet address of your home.

The surcharge and the tax stay on your board. Most prices hold for a quarter of an hour; a column is the average of its hour. Below the line the price is negative.

## What you can set

- **Price zone:** the 15 zones whose prices Energy-Charts gives under an open licence. The others, such as Finland, Spain or the north of Sweden, are not free for everybody and are missing here.
- **Surcharge in ct/kWh:** what your supplier, the grid and the state add to each kilowatt hour, before tax, such as `15.3`. With `0` you see the plain price of the exchange.
- **Tax in %:** such as `19`. It is added to the price and the surcharge.

All prices are in euro cents, in countries with another currency too. You can add it several times, each with a zone of its own. A button fetches the prices anew.

## Licence

MIT, see [LICENSE](LICENSE). The prices are from Bundesnetzagentur | [SMARD.de](https://www.smard.de/) through [Energy-Charts.info](https://www.energy-charts.info/), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), here as averages of an hour and with what you add to them.
