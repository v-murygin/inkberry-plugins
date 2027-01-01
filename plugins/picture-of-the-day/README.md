# Picture of the day

The picture of the day, with what it shows and who made it: of space, from NASA, or of anything, from Wikimedia Commons. A plugin for [Inkberry](https://github.com/v-murygin/inkberry), and an example with a script that fetches a picture.

![Uranus with its rings, and beside it the title of the picture and who made it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Picture of the day under **More plugins** and press **Install**.

## What you can set

- **Where it comes from:** NASA, whose [Astronomy Picture of the Day](https://science.nasa.gov/apod/) shows space and the sky, or [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Picture_of_the_day), with animals, buildings, paintings and everything else.

To see both, add the plugin twice.

## What it asks

Only the one that you have chosen, every 6 hours:

- `science.nasa.gov`, NASA: what the picture of the day is and who made it. `assets.science.nasa.gov`, where the picture itself lies.
- `commons.wikimedia.org`, Wikimedia Commons: which picture it is today and what it shows. It learns the language of your panel. `thumb.wikimedia.org`, where the picture itself lies, in a small size.

Each learns the internet address of your home.

The titles of NASA are in English. The words of Wikimedia Commons are in the language of your panel if somebody has written them, and otherwise in English. Its picture changes at midnight in UTC, and the panel shows the new one some hours later at the latest.

On some days the picture of the day is a film. The panel then shows a small picture of it if there is one, and otherwise the words alone. A very wide picture loses its edges on a lying panel.

## Licence

The plugin is MIT, see [LICENSE](LICENSE). The pictures are not: those of NASA's Astronomy Picture of the Day often belong to the people who took them, and each one of [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Picture_of_the_day) has its own licence. Who made the picture, and the licence if there is one, stands beside it on the panel.

Pictures in this folder, made smaller: [The Rings and Moons of Uranus](https://science.nasa.gov/image-article/apod-2026-december-29-the-rings-and-moons-of-uranus/) by NASA, ESA, CSA and STScI, [free to use](https://www.stsci.edu/copyright), in `samples/day.jpg` and `picture.png`, [Snowflake (lumehelves)](https://commons.wikimedia.org/wiki/File:Snowflake_(lumehelves).jpg) by Janek Lass, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), in `samples/snowflake.jpg`, and [A Meat Stall with the Holy Family Giving Alms](https://commons.wikimedia.org/wiki/File:A_Meat_Stall_with_the_Holy_Family_Giving_Alms_-_Pieter_Aertsen_-_Google_Cultural_Institute.jpg) by Pieter Aertsen, public domain, in `samples/painting.jpg`.
