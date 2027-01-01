# Crypto prices

What Bitcoin and up to five other coins cost, how the price has changed in 24 hours, and a line of the last week. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The price of Bitcoin in large digits with a line of its week, and three other coins below it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Crypto prices under **More plugins** and press **Install**.

## What it asks

- `api.coinpaprika.com`, the price service CoinPaprika, without a key: the prices of the 250 largest coins, and the last week of each coin that you have chosen, every hour. It learns the internet address of your home, your currency and your coins.

CoinPaprika gives this away for personal use that earns no money, and up to 20,000 questions a month for one home. One plugin with six coins asks about 5,000.

## What you can set

- **Coins:** up to six names with commas, such as `Bitcoin, Ethereum, Solana`. Short names such as `BTC` do as well. The first one is shown large. It has to be one of the 250 largest coins.
- **Currency:** one of 19. The line of the week always follows the price in dollars.

You can add it several times, each with coins of its own.

## Licence

MIT, see [LICENSE](LICENSE). The prices are [powered by CoinPaprika](https://coinpaprika.com). The page says so too, because its [terms](https://coinpaprika.com/terms-api) ask for it.
