# US sports teams

The next and the last game of your team of the MLB, the NBA or the NFL: the day and the time at your home, the opponent and the result. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The next game of the New York Yankees in large letters, and their last result beside it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find US sports teams under **More plugins** and press **Install**.

## What it asks

- `api.balldontlie.io`, the sports service BALLDONTLIE: the teams of the league and the games of your team, every 3 hours, with two to four requests. It gets your key, and learns your team and the internet address of your home.

Between two seasons the page shows the last game of the old season, and the first one of the new season as soon as it is known. After a game it can take up to 3 hours until the result is there; the button **Refresh** fetches it at once.

## What you can set

- **Team:** one of the 92 teams of the three leagues.
- **Free key:** make an account at [app.balldontlie.io](https://app.balldontlie.io/signup) and copy the key from there. The free plan is enough. It allows 5 requests a minute, so wait a minute before you press **Refresh** again.

You can add it several times, each with a team of its own. They share the 5 requests a minute.

The NHL is missing: its games are not in the free plan of this service, and the terms of the NHL do not allow programs to collect them from its own site.

## What was not tried

The requests are written from the documentation of BALLDONTLIE. Nobody has tried them with a real key yet.

## Licence

MIT, see [LICENSE](LICENSE). The data are from [BALLDONTLIE](https://www.balldontlie.io/). This plugin has nothing to do with the leagues and the teams; their names belong to them.
