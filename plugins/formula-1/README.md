# Formula 1

The next race with its date and time at your home, the sessions of the weekend, and the table of the drivers. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The Canadian Grand Prix on 24 May in large letters, and beside it the five sessions of the weekend with their times](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Formula 1 under **More plugins** and press **Install**.

## What it asks

- `api.jolpi.ca`, the open database Jolpica, which goes on with Ergast: the races of the year and the table of the drivers, every 3 hours, with two or three requests. It learns the internet address of your home, but not your driver. No key is needed.

## What you can set

- **Your driver:** the family name or the three letters from television, such as `Norris` or `NOR`. Then the second view shows that place in large digits and marks the row. Without a driver it shows the first one.

One button changes between the next race and the table. The session that comes next is marked. Three hours after the start of a race the next one takes its place, and the points are new as soon as Jolpica has them.

Between two seasons the plugin shows the last table, until the calendar of the new year is known. While that has no times yet, you see the races after the next one instead of its sessions.

The names of races, circuits and drivers are in English for everybody.

## Licence

The plugin is MIT, see [LICENSE](LICENSE). The data that it fetches are from [Jolpica F1](https://github.com/jolpica/jolpica-f1), licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): free for you at home, but not for commercial use. The samples in this folder are written by hand: the points in them, the times of the sessions, the dates of 2027 and one circuit are made up.

The plugin has nothing to do with Formula 1, its teams or its organisers.
