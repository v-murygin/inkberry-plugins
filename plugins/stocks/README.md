# Stocks

Prices of shares and funds, with the change since the day of trade before and a line of the last 30 days of trade. One symbol fills the page, up to eight are rows. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![Four symbols, each with a line of its last weeks, its price and its change](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Stocks under **More plugins** and press **Install**.

## What you need

A free key of [Twelve Data](https://twelvedata.com/pricing): make an account with the plan Basic, and copy the key from its dashboard. This plan is for your own use and covers shares and funds of the United States, currencies and large coins. Most other exchanges need a paid plan.

## What it asks

- `api.twelvedata.com`: the prices of your symbols, every 6 hours. It learns the internet address of your home, your key and your symbols.

The free plan has 800 credits a day and 8 a minute, and each symbol costs one. Eight symbols take 32 a day. So the page has the prices of the close, and during the day those of some hours ago. The date above says which day they are from.

## What you can set

- **Free key from twelvedata.com:** the key. It stays on your board and goes only to Twelve Data.
- **Symbols:** up to eight with commas, such as `SPY, AAPL, EUR/USD`. Another exchange follows a colon: `TRP:TSX`.

If you add it several times, all of them together may ask for eight symbols a minute.

## Not tried yet

It was tried with the public demo key of Twelve Data, which knows only a few symbols, and not with a key of one's own.

## Licence

MIT, see [LICENSE](LICENSE). The data are provided by [Twelve Data](https://twelvedata.com/), which the page names too, as its [rules](https://support.twelvedata.com/en/articles/12647398-attribution-rules) ask where others see the prices.
