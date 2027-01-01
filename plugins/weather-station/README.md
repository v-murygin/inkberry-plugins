# My weather station

What your own weather station measures now: temperature, wind, rain, pressure and humidity. It takes a station of Ecowitt at home, one of Tempest, or any that sends its values to Weather Underground. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![14 degrees in large digits, the wind from the west on a dial, and the rain of today, the pressure and the humidity below](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find My weather station under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

Only the service that you choose, every 30 minutes:

- **Ecowitt:** the address that you type, which is your gateway at home. Nothing leaves your home.
- **Tempest:** `swd.weatherflow.com`. It learns the number of your station, your token and the internet address of your home.
- **Weather Underground:** `api.weather.com`. It learns the ID of your station, your API key and the internet address of your home.

## What you need

| Station | What to enter | Where to find it |
|---|---|---|
| Ecowitt with a gateway or a console that has pages of its own, such as GW1100, GW2000 or GW3000 | the address, such as `http://192.168.1.30` | the list of devices in your router, or the app of Ecowitt |
| Tempest | the number of the station and a token | the number is in the address of your station at [tempestwx.com](https://tempestwx.com/). The token is there under **Settings**, **Data Authorizations**, **Create Token** |
| Any other that sends to Weather Underground | the ID of the station, such as `KMAHANOV10`, and an API key | at [wunderground.com](https://www.wunderground.com/member/api-keys), under **Member Settings**, **API Keys** |

The token and the API key are free for the owner of a station. Tempest gives the values of a station to its owner, for personal use. So does [Weather Underground](https://weather.com/privacy/terms-of-use), which also wants to be named as the source: the page does that.

Netatmo is missing, because it wants a sign-in on a page of its own.

## What you can set

- **Where the values come from,** and what the table above names for it.
- **Unit of the wind** and **unit of the pressure:** as the panel, or another one. Temperature and rain follow the panel.

You can add it several times, each with a station of its own. A button asks anew.

## What it shows

The arrow on the dial flies with the wind, and north is up. "Feels like" is what the station or its service calculates; an older Ecowitt may not have it. The arrow beside the pressure says whether it rises or falls, which only Tempest tells. If the last values are more than two hours old, the page says since when the station is silent.

## Not tried yet

It was written from the documentation of the three services and tried with made-up answers in their shapes, not with a real station. An Ecowitt gateway whose pages have a password was not tried either. All samples are made up.

## Licence

MIT, see [LICENSE](LICENSE). Ecowitt, Tempest, Weather Underground and Netatmo belong to their makers, who have nothing to do with this plugin.
