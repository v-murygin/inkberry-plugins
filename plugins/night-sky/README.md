# Night sky

What the eye can see tonight, without a telescope: the planets, how long it is dark, the moon and large meteor showers. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![Fully dark from 18:15 to 06:10 and the moon at 13 percent. Below, bars on a line of time for Saturn, Jupiter, Mars, Venus and the moon, and the Quadrantids with up to 80 meteors an hour](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Night sky under **More plugins** and press **Install**.

## What it shows

- **Fully dark:** when the sun is more than 18 degrees below the horizon. In summer in the north that may not happen at all, and the page says so.
- **Planets:** Mercury, Venus, Mars, Jupiter and Saturn, if they stand high enough and the sky is dark enough for them. The bar shows when, the letters where it stands first and last. "Until" and "from" leave out the other end, which is dusk or dawn.
- **The moon:** how much of it is lit, and when it is up.
- **Meteors:** the seven showers with 18 or more an hour. The number is what one person may see at the best hour of the peak night, under a dark sky. In a town it is far less. Between the showers the page names the next one.

After sunrise it turns to the coming night. Clouds, houses and hills it does not know.

## What it asks

It asks nobody. It calculates all of this from your place and the date.

## What you can set

There is nothing to set but the place, if the panel does not know it yet.

## How exact it is

Compared with [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) for Berlin and Sydney, at four hours of each of four days in 2027, the sun, the moon and the planets are less than 0.1 degrees off. Times are in steps of five minutes. The peaks of the meteor showers are within seven hours of those in the [calendar for 2027](https://www.imo.net/files/meteor-shower/cal2027.pdf) of the International Meteor Organization.

A planet counts as visible from 6 degrees above the horizon, and a bright one sooner after sunset than a faint one. These limits are rules of thumb.

## Licence

MIT, see [LICENSE](LICENSE). The planets follow the [approximate positions](https://ssd.jpl.nasa.gov/planets/approx_pos.html) of JPL, the moon Jean Meeus, "Astronomical Algorithms", and the meteor showers the calendar named above.
