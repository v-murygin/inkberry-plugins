# Football

The table of a league with your team marked, the results of the last round and the games of the next one. In a cup, the next game and the last results. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The place of Borussia Dortmund in large digits, its next game, and the whole table of the Bundesliga beside them](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Football under **More plugins** and press **Install**.

## What it asks

- `api.openligadb.de`, the open sports database OpenLigaDB: the games of two rounds and the table, every 3 hours, with two to four requests. It learns the league and the internet address of your home, but not your team.

The plugin finds the season by itself. Between two seasons it shows the last table, and the first round of the new season as soon as it is known. At the end of a match day the results can be up to 3 hours old; the button **Refresh** fetches them at once.

## What you can set

- **League:** the three German leagues, the women's Bundesliga, the DFB-Pokal, the Premier League, the Eredivisie or the Champions League.
- **Your team:** its name or a part of it, such as `Dortmund`. The names are German for some teams, such as `Brügge`. Without a team the first of the table is shown large. If no row is marked, the name was not found: write it as it stands in the table.

You can add it several times, each with a league and a team of its own. One button changes between the overview and the games.

Volunteers enter the results. In the leagues outside Germany some can be late, or a new season can be missing. Of a round with more than ten games the page shows ten.

## Licence

MIT, see [LICENSE](LICENSE). The data are from OpenLigaDB ([www.openligadb.de](https://www.openligadb.de/)), licensed under the [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
