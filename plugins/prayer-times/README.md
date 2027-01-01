# Prayer times

The next prayer in large letters, the five times of the day with the sunrise, and the Hijri date. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![Dhuhr at 12:14 in large digits, the times of the day in Berlin beside it, and the date 10 Shawwal 1448](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Prayer times under **More plugins** and press **Install**.

## What it shows

After Isha the page is about the next day. It changes within five minutes after a prayer has begun.

The times are calculated on the board from the height of the sun at your place. With its own method, the result was compared with what the authority has published:

| Place | Published by | Days | Difference |
|---|---|---|---|
| Istanbul | Diyanet | 365, of 2027 | at most 2 minutes, mostly 0 or 1 |
| Kuala Lumpur | JAKIM | 365, of 2027 | at most 1 minute |
| Jakarta | Kemenag | 122, of 2026 | at most 1 minute |
| Singapore | MUIS | 365, of 2026 | at most 2 minutes, mostly 0 or 1 |

The other methods have the angles that are commonly given for them, and no table to compare with. A mosque can have a timetable of its own. If yours does, follow that one.

## What it asks

It asks nobody. It uses the place that you have given to Inkberry.

## What you can set

- **Method:** whose angles of the sun count for Fajr and Isha. Turkey, Dubai, Malaysia, Singapore and Indonesia also have the few minutes that are added there. For the last three, these minutes were measured from the same timetables as above.
- **Asr:** when a shadow is as long as the thing itself (Shafi'i, Maliki, Hanbali), or twice as long (Hanafi), on top of its shadow at noon.
- **Fajr and Isha where it does not get dark:** how much of the night they may take at most, for summers in the north.
- **Hijri date:** the calendar Umm al-Qura of Saudi Arabia, or a day earlier or later, as the moon was seen in your country. The day changes at midnight here, not at sunset. The plugin knows this calendar until 2055.

Where the sun does not rise or set at all on a day, the times of the 45th degree of latitude count.

You can add it several times, each with a place of its own.

## Licence

MIT, see [LICENSE](LICENSE).
