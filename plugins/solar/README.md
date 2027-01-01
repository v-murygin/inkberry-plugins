# Solar power

What your solar panels make now and what they have made today, what the house takes, how full the battery is, and what goes to the grid or comes from it. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![4.2 kW from the sun now, 14.6 kWh made today, and below the house, the battery at 82% and 2.4 kW that go to the grid](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Solar power under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

Only the one that you choose, every 15 minutes:

- **Fronius:** the inverter at the address that you type. Nothing leaves your home.
- **SolarEdge:** `monitoringapi.solaredge.com`, for the overview and the power now of your site. It gets your API key and the number of the site. SolarEdge allows 300 questions a day for a key; the plugin needs about 100, and twice as many for the site.

## What you can set

- **Your inverter:** Fronius or SolarEdge.
- **Address,** only for Fronius: where you open the pages of the inverter, such as `http://192.168.1.30`. A GEN24, Tauro or Verto answers only if its Solar API is switched on: in its own pages under **Communication**, **Solar API**. Newer ones come with it switched off.
- **API key,** only for SolarEdge: it is free. In the monitoring portal open your site, then **Admin**, **Site Access**, **Access Control**, **API Access**. Accept the terms there, and make a key for this site. If you do not see this page, ask your installer for the key.
- **Number of the site,** only for SolarEdge and only if your key is for several sites. Without it the first one is taken.

Consumption and grid appear only if a meter is installed. In the evening the large number is what the day has brought. A Fronius GEN24, Tauro or Verto does not tell what it has made today, so this number is missing there. "Self-supplied" is the part of what the house takes now that does not come from the grid.

For an inverter of another maker that is in your Home Assistant, take the plugin Home Assistant.

## Not tried yet

It was written from the documentation of Fronius and SolarEdge and tried with answers in the form that stands there, not with a real inverter or a real key. The numbers in the pictures are made up.

## Licence

MIT, see [LICENSE](LICENSE). Fronius and SolarEdge belong to their makers, who have nothing to do with this plugin.
