# Filament spools

Which spools for your 3D printer are nearly empty, or all of them, with material, colour and how many grams are left. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![3 spools have less than 200 g left, and a row for each with grams, material, colour, name and number](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Filament spools under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, which is your [Spoolman](https://github.com/Donkie/Spoolman), once an hour. It only reads the list of spools: it changes nothing. There is no key, because Spoolman has none.

## What you can set

- **Address:** where you open Spoolman, such as `http://192.168.1.5:7912`.
- **Which spools:** only those that are nearly empty, with their number in large letters, or all. If none is nearly empty, you see a 0 and the spools that will be next.
- **Nearly empty is less than:** 100, 200, 300 or 500 g.

You can add it several times, for example once for each of the two lists.

The emptiest spool comes first. A longer list has several pages, and a button turns them. The number with # is the one that Spoolman has given to the spool. The colour is a word, made from the colour that you have chosen in Spoolman, because a panel has only a few colours of its own.

A spool stands here only if Spoolman knows its weight when it was full, otherwise it cannot know what is left. Spools that you have put into the archive are left out. The list has the 100 emptiest.

## Not tried yet

It was written from the source code of Spoolman and tried with made-up answers, not with a real one.

## Licence

MIT, see [LICENSE](LICENSE). Spoolman belongs to its makers, who have nothing to do with this plugin.
