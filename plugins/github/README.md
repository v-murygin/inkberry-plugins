# GitHub contributions

A year of contributions on GitHub as a grid, with their number and the streak. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![1327 contributions in a year in large letters, a streak of 12 days, and below them the grid of the year](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find GitHub contributions under **More plugins** and press **Install**.

## What it shows

Each column of the grid is a week, and each square a day: the larger it is, the more was done. The days of the present streak have a colour of their own. Today counts for the streak only once something was done, so a streak does not end before the day is over. Upright panels show the year in two halves.

What counts as a contribution is [up to GitHub](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference).

## What it asks

- `api.github.com`, the official interface of GitHub: the calendar of contributions of one person, every 3 hours. It gets your token and the name that you enter.

## What you can set

- **Token of GitHub.** Make one at [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new): give it a name and a time after which it ends, leave **Public repositories** chosen, add no permission, and press **Generate token**. It can then read only what is public. When it has ended, the page of the plugin says so, and you enter a new one.
- **Name on GitHub.** Leave it empty for your own contributions, or enter the name of somebody else.

You can add it several times, each with a person of its own.

**Why a token?** GitHub answers this question only to those who are signed in. There are free services that need none, but they read it off the pages of GitHub, whose [rules](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies#7-information-usage-restrictions) allow that only for research and archives. They would also learn whose grid you look at, and can stop any day.

## Not tried yet

It was written from the documentation of GitHub and tried with made-up answers, not with a real token.

## Licence

MIT, see [LICENSE](LICENSE). The data are from [GitHub](https://github.com/). This plugin is not made by GitHub.
