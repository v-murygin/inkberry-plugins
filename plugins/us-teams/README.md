# US sports teams

The next and the last game of your team of the MLB, the NBA, the NFL or the NHL: the day and the time at your home, the opponent and the result. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The next game of the New York Yankees in large letters, and their last result beside it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find US sports teams under **More plugins** and press **Install**.

## What it asks

- `api.balldontlie.io`, the sports service BALLDONTLIE: the teams of the league and the games of your team, every 3 hours, with two to four requests. It gets your key, and learns your team and the internet address of your home.

Between two seasons the page shows the last game of the old season, and the first one of the new season as soon as it is known. After a game it can take up to 3 hours until the result is there; the button **Refresh** fetches it at once.

## What you can set

- **Team:** one of the 92 teams of the MLB, the NBA and the NFL.
- **Or a team of the NHL:** one of its 32 teams. It then counts instead of the team above, and it needs a paid key.
- **Key:** make an account at [app.balldontlie.io](https://app.balldontlie.io/signup) and copy the key from there.
  - For the MLB, the NBA and the NFL the free plan is enough. It allows 5 requests a minute, so wait a minute before you press **Refresh** again.
  - For the NHL subscribe there to the plan ALL-STAR for the NHL. In December 2026 it cost 9.99 dollars a month, or 95.90 dollars a year. The key stays the same.

You can add it several times, each with a team of its own. With a free key they share the 5 requests a minute.

## What was not tried

The requests are written from the documentation of BALLDONTLIE. Nobody has tried them with a real key yet.

## Licence

MIT, see [LICENSE](LICENSE). The data are from [BALLDONTLIE](https://www.balldontlie.io/). This plugin has nothing to do with the leagues and the teams; their names belong to them.
