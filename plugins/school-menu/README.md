# School menu

What there is for lunch at school today and tomorrow: the dish in large letters, the other dishes, and what comes with them. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![Mandarin Orange Chicken for today and a corn dog for tomorrow, each with its sides](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find School menu under **More plugins** and press **Install**.

## What it shows

Today and the next day with a menu, so on a Friday also Monday. Dishes for a few grades only stand below the one that is for everybody, and short forms are written out: "(Gr 3-5 Only)" becomes "(grades 3 to 5)". If the school writes "No school" instead of a menu, the page says so. Without any menu in the next ten days, the page is skipped.

**Do not use it for allergies.** It shows the names of the dishes and nothing about what is in them. Ask the school.

## What it asks

Every 12 hours, and only if you have chosen the menu page of the school. Both services are for schools in the USA. They learn the internet address of your home and which school it is.

- `*.api.nutrislice.com`, the service Nutrislice, where every district has an address of its own: the menu of this week, and of the next one if this one ends soon.
- `menus.healthepro.com`, the service Health-e Pro: the list of menus of your school, and the menu of this month and, at its end, of the next one.

With a menu of your own it asks nobody.

## What you can set

- **Where the menu comes from:** the menu page of the school, or what you write for each weekday. The page then asks only for what belongs to it.
- **Address of its menu page:** open the page with the menu for lunch in a browser and copy its address as it stands there. It looks like `https://DISTRICT.nutrislice.com/menu/SCHOOL/lunch` or `https://menus.healthepro.com/organizations/1/sites/2/menus/3`. The address for breakfast works as well.
- **Monday to Saturday:** your own menu, for every school that has neither page, in any country. The first word or words are shown large, and what follows after a comma is what comes with it: `Pasta, salad, apple`. It repeats every week until you change it. Leave a day empty if there is nothing.

You can add it several times, each with a school of its own.

## How it was tried

With the real menus of one school at each of the two services, in December 2026. Neither service has written down how programs may ask for the menus, so a change there can stop it. Both have pages of schools where nothing is published; then there is nothing to show.

## Licence

MIT, see [LICENSE](LICENSE). The menus come from the school through [Nutrislice](https://nutrislice.com/) or [Health-e Pro](https://www.healthepro.com/), which have nothing to do with this plugin. The dishes in the samples are those of two public schools; the menu "own" is made up.
