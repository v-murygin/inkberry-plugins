# Holidays

How many days until the next public holiday and the next school holidays, for your country and region. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![55 days until a public holiday in Berlin and 20 days until the winter holidays, with the Easter holidays below](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Holidays under **More plugins** and press **Install**.

## What it asks

Once a day, without a key:

- `openholidaysapi.org`, the OpenHolidays API: public and school holidays of some 35 countries, most of them in Europe. It learns the country and the region.
- `nagerholidays.com`, Nager.Date: the public holidays of the other countries, and of those for which the first one has no dates yet. It learns the country.

Both learn the internet address of your home.

## What you can set

- **Country:** its English name or its two letters, such as `Germany` or `DE`. Empty, it is the country of your panel.
- **Region:** its name or its code, such as `Berlin`, `Bavaria` or `BY`. Without a region the page has only the holidays of the whole country. In many countries, such as Germany and France, each region has school holidays of its own, so they need one.
  - Belgium has communities: `BE-NL`, `BE-FR` or `BE-DE`.
  - Some Swiss cantons have several kinds of schools, such as `CH-BE-VS` and `CH-BE-EO` in Bern.
  - Outside the countries of the OpenHolidays API write the code: `CA` for California, `SCT` for Scotland.
- **School holidays too:** switch it off for public holidays alone.

If it does not know a region, its message lists those that it knows.

## Good to know

- There are no school holidays for the countries that only Nager.Date has, nor for some others, such as Ireland, Spain and Sweden.
- The names come in the language of your panel if the service has them in it, otherwise in English.
- Days that are only expected, such as those after the moon, have "around" before the date.
- Half days and days off that are not for everybody are left out.

You can add it several times, for example for the grandparents in another region.

## Licence

MIT, see [LICENSE](LICENSE). The holidays are from the [OpenHolidays API](https://www.openholidaysapi.org/), under the [Open Database License](https://github.com/openpotato/openholidaysapi.data/blob/main/LICENSE), and from [Nager.Date](https://nagerholidays.com/), which is free for private and non-profit use.
