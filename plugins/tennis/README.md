# Tennis

The matches of today and the results of the large tournaments, for women and men, with one or two players of your own marked and on top. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A quarter-final that is being played with its sets in large digits, the own player marked, and three other matches below it](picture.png)

## Install

You need a free key. Open [Live Tennis API](https://livetennisapi.com/subscribe/free), enter your email and confirm it; no payment card is asked for.

Then, on your phone, open **Plugins** on the pages of your panel, find Tennis under **More plugins** and press **Install**. Enter the key in its settings.

It works for tournaments everywhere.

## What it shows

Your players come first, whether they play now, play later or have played. Then come the matches that are being played, those until tomorrow evening, and the results of the last three days. Further ones are behind the buttons **More matches** and **Back**. Only singles, without the qualifying rounds. Times are in the time zone of your panel.

While no large tournament is played, such as in December, there is nothing to show and the page is skipped.

## What it asks

- `api.livetennisapi.com`, with your key. It learns the tournaments that you chose and the internet address of your home, but not your players: the plugin looks for them itself.

How often depends on the plan of your key:

| | Free | Basic, 9.99 dollars a month |
|---|---|---|
| Matches being played | every 20 minutes | every 10 minutes |
| Later matches | every 3 hours | every 3 hours |
| Results | every 38 hours | every 30 minutes |
| Questions | 80 of 100 a day, and 19 or 20 of 20 a month for results | about 200 of 1,000 a day |

So with a free key the results can be more than a day old. Every change of a setting asks once more, and the plugin added twice needs twice as much: a free key is only enough for one. When the 20 questions for results are used up, the page goes on without results until the next month. These are the plans of the end of 2026.

## What you can set

- **Key** and **Plan of the key**
- **Who plays:** women and men, only women, or only men.
- **Tournaments:** only Grand Slams; also the 1000 tournaments, the finals of the year and the cups of nations; or all of ATP and WTA.
- **Your player** and **A second player:** the last name is enough, such as `Swiatek`, with or without its accents. They are marked only in the tournaments that you chose.

## Not tried yet

The plugin was written from the documentation of the service and tried with made-up answers, without a real key. The players and results in the picture are invented.

## Licence

MIT, see [LICENSE](LICENSE). Scores by [Live Tennis API](https://livetennisapi.com/), which has nothing to do with this plugin.
