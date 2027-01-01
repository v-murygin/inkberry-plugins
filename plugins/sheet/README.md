# Table

The first lines of a table that you keep somewhere else: who won the last game nights, who works when, what there is to buy. If the table is a single value, it is shown large. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A table with five players, their wins and their points](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Table under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter. Press **Install** there once more.

## A Google Sheet

1. Open the sheet on a computer and choose **File**, **Share**, **Publish to web**.
2. Choose the one tab that the panel shall show, and press **Publish**.
3. Copy the address that appears there into the settings of the plugin.

**Everybody who has this address can read that tab.** So keep what is private in another tab.

The address in the browser works as well if the sheet is shared with "Anyone with the link". Then everybody with the address can read all tabs.

Make a tab only for the panel if your table is larger than the page: with `=QUERY(…)` or plain references such as `=Games!B2` it holds just what you want to see. Google can take some minutes until a change arrives.

## Any other table

Any address that gives a CSV file, with commas, semicolons or tabs and in UTF-8, also from a device in your home.

## What it asks

Once an hour the address that you enter. For a Google Sheet that is `docs.google.com`, which leads on to another host of Google below `googleusercontent.com`, such as `doc-08-4o-sheets.googleusercontent.com`. It learns the internet address of your home.

## What you can set

- **Address of the table,** see above.
- **The first line has the headings:** switch it off if the first line is already part of the table.

You can add it several times, each with a table of its own, and give each a name.

## What the page shows

Up to 12 lines and 6 columns, as many as can be read from a distance: about 8 lines and 4 columns on a panel of 800x480, fewer on a small one or upright. The first columns and lines count, so put there what matters. A column with only numbers is set to the right, except the first one. Long texts are cut. The file may have at most 1 MB.

## How it was tried

With public Google Sheets of both kinds, in December 2026. A sheet that is not published gives a message on your phone that says what to do. The tables in the samples are made up.

## Licence

MIT, see [LICENSE](LICENSE). Google Sheets belongs to Google, which has nothing to do with this plugin.
