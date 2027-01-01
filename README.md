# Plugins for Inkberry

What your e-ink panel can show. [Inkberry](https://github.com/v-murygin/inkberry) is a light dashboard for panels on a Raspberry Pi, and everything here is installed from the phone.

**Install one:** on your phone, open **Plugins** on the pages of your panel, find it under **More plugins** and press **Install**. Then choose how it looks and when it is shown. Before that, the card says whom the plugin asks, what it may read and whether it needs a key. A plugin that asks a device in your home or an address that you enter needs a tick first.

**Make one:** most plugins are a page of HTML with a small manifest, and some have a short script. You need no Raspberry Pi and no panel. [Your first plugin](docs/first-plugin.md) takes you there step by step, or [an AI assistant writes it](docs/assistants.md) with the skill from here. Then [bring it into the store](CONTRIBUTING.md): by a pull request, or only by its link.

**Miss one?** [Wish for it](https://github.com/v-murygin/inkberry-plugins/issues/new?template=wish.yml).

## Gallery

<!-- gallery: tools/gallery writes it -->

[Calendar](#calendar) · [Weather](#weather) · [News](#news) · [Work](#work) · [Finance](#finance) · [Travel](#travel) · [Sport](#sport) · [Entertainment](#entertainment) · [Photos](#photos) · [Smart home](#smart-home)

### Calendar

<table>
<tr><td width="50%" valign="top"><a href="plugins/countdown"><img src="plugins/countdown/picture.png" alt="Countdown on a panel" width="100%"></a><br><b><a href="plugins/countdown">Countdown</a></b><br>The days and weeks that are left until a day that you choose, once or every year.<br><sub>works without the internet</sub></td><td width="50%" valign="top"><a href="plugins/progress"><img src="plugins/progress/picture.png" alt="Progress of the year on a panel" width="100%"></a><br><b><a href="plugins/progress">Progress of the year</a></b><br>How much of the year, the month and the week has passed, and of a time of your own such as a school year.<br><sub>works without the internet</sub></td></tr>
</table>

### Weather

<table>
<tr><td width="50%" valign="top"><a href="plugins/air-quality"><img src="plugins/air-quality/picture.png" alt="Air, sun and pollen on a panel" width="100%"></a><br><b><a href="plugins/air-quality">Air, sun and pollen</a></b><br>Air quality, UV index and pollen of today in your town, each with a word for what it means.</td><td width="50%" valign="top"><a href="plugins/moon"><img src="plugins/moon/picture.png" alt="Moon on a panel" width="100%"></a><br><b><a href="plugins/moon">Moon</a></b><br>The moon as it looks today, the name of its phase, and when it is full and new again.<br><sub>works without the internet</sub></td></tr>
</table>

### News

<table>
<tr><td width="50%" valign="top"><a href="plugins/feed"><img src="plugins/feed/picture.png" alt="News from a feed on a panel" width="100%"></a><br><b><a href="plugins/feed">News from a feed</a></b><br>The latest titles of a site that has an RSS or Atom feed.<br><sub>asks an address of yours</sub></td><td width="50%" valign="top"><a href="plugins/on-this-day"><img src="plugins/on-this-day/picture.png" alt="On this day on a panel" width="100%"></a><br><b><a href="plugins/on-this-day">On this day</a></b><br>What happened on this day in other years, from Wikipedia.</td></tr>
<tr><td width="50%" valign="top"><a href="plugins/launches"><img src="plugins/launches/picture.png" alt="Rocket launches on a panel" width="100%"></a><br><b><a href="plugins/launches">Rocket launches</a></b><br>The next launch of a rocket into space, and those after it.</td></tr>
</table>

### Work

<table>
<tr><td width="50%" valign="top"><a href="plugins/github"><img src="plugins/github/picture.png" alt="GitHub contributions on a panel" width="100%"></a><br><b><a href="plugins/github">GitHub contributions</a></b><br>A year of contributions on GitHub as a grid, with their number and the streak.<br><sub>needs a key</sub></td><td width="50%" valign="top"><a href="plugins/todoist"><img src="plugins/todoist/picture.png" alt="Tasks for Todoist on a panel" width="100%"></a><br><b><a href="plugins/todoist">Tasks for Todoist</a></b><br>Your tasks for today from Todoist. Not created by, affiliated with, or supported by Todoist.<br><sub>needs a key</sub></td></tr>
</table>

### Finance

<table>
<tr><td width="50%" valign="top"><a href="plugins/crypto"><img src="plugins/crypto/picture.png" alt="Crypto prices on a panel" width="100%"></a><br><b><a href="plugins/crypto">Crypto prices</a></b><br>What Bitcoin and other coins cost, with the change in a day and a line of the week.</td><td width="50%" valign="top"><a href="plugins/electricity-price"><img src="plugins/electricity-price/picture.png" alt="Electricity price on a panel" width="100%"></a><br><b><a href="plugins/electricity-price">Electricity price</a></b><br>The price of electricity on the exchange by the hour, today and tomorrow, with the cheapest hours.</td></tr>
<tr><td width="50%" valign="top"><a href="plugins/exchange-rates"><img src="plugins/exchange-rates/picture.png" alt="Exchange rates on a panel" width="100%"></a><br><b><a href="plugins/exchange-rates">Exchange rates</a></b><br>What your money is worth in other currencies.</td><td width="50%" valign="top"><a href="plugins/stocks"><img src="plugins/stocks/picture.png" alt="Stocks on a panel" width="100%"></a><br><b><a href="plugins/stocks">Stocks</a></b><br>Prices of shares and funds, with the change in a day and a line of the last weeks.<br><sub>needs a key</sub></td></tr>
</table>

### Travel

<table>
<tr><td width="50%" valign="top"><a href="plugins/departures"><img src="plugins/departures/picture.png" alt="Departures in Norway on a panel" width="100%"></a><br><b><a href="plugins/departures">Departures in Norway</a></b><br>The next trains, buses, trams and boats from a stop in Norway.</td><td width="50%" valign="top"><a href="plugins/transit"><img src="plugins/transit/picture.png" alt="Public transport on a panel" width="100%"></a><br><b><a href="plugins/transit">Public transport</a></b><br>The next trains, buses and trams from a stop, in many countries.</td></tr>
</table>

### Sport

<table>
<tr><td width="50%" valign="top"><a href="plugins/football"><img src="plugins/football/picture.png" alt="Football on a panel" width="100%"></a><br><b><a href="plugins/football">Football</a></b><br>The table of a league or the rounds of a cup, with the last results and the next games.</td><td width="50%" valign="top"><a href="plugins/us-teams"><img src="plugins/us-teams/picture.png" alt="US sports teams on a panel" width="100%"></a><br><b><a href="plugins/us-teams">US sports teams</a></b><br>The next and the last game of a team of the MLB, the NBA or the NFL.<br><sub>needs a key</sub></td></tr>
</table>

### Entertainment

<table>
<tr><td width="50%" valign="top"><a href="plugins/xkcd"><img src="plugins/xkcd/picture.png" alt="Comic from xkcd on a panel" width="100%"></a><br><b><a href="plugins/xkcd">Comic from xkcd</a></b><br>A webcomic of romance, sarcasm, math and language: the newest one, or an older one each day.</td><td width="50%" valign="top"><a href="plugins/word-of-the-day"><img src="plugins/word-of-the-day/picture.png" alt="English word of the day on a panel" width="100%"></a><br><b><a href="plugins/word-of-the-day">English word of the day</a></b><br>An English word for each day, with its meaning in English.</td></tr>
<tr><td width="50%" valign="top"><a href="plugins/quotes"><img src="plugins/quotes/picture.png" alt="Quote of the day on a panel" width="100%"></a><br><b><a href="plugins/quotes">Quote of the day</a></b><br>A line for each day from a great book, play or poem.<br><sub>works without the internet</sub></td></tr>
</table>

### Photos

<table>
<tr><td width="50%" valign="top"><a href="plugins/immich"><img src="plugins/immich/picture.png" alt="Photos from Immich on a panel" width="100%"></a><br><b><a href="plugins/immich">Photos from Immich</a></b><br>Photos from your own Immich: an album, your favourites or all of them, with date and place.<br><sub>needs a key · asks an address of yours</sub></td><td width="50%" valign="top"><a href="plugins/image-address"><img src="plugins/image-address/picture.png" alt="Picture from an address on a panel" width="100%"></a><br><b><a href="plugins/image-address">Picture from an address</a></b><br>A picture from a link of your own: a camera, a chart, a comic, or a page that another program draws.<br><sub>asks an address of yours</sub></td></tr>
<tr><td width="50%" valign="top"><a href="plugins/space"><img src="plugins/space/picture.png" alt="Picture from space on a panel" width="100%"></a><br><b><a href="plugins/space">Picture from space</a></b><br>The astronomy picture of the day from NASA, with its title.</td><td width="50%" valign="top"><a href="plugins/picture-of-the-day"><img src="plugins/picture-of-the-day/picture.png" alt="Picture of the day on a panel" width="100%"></a><br><b><a href="plugins/picture-of-the-day">Picture of the day</a></b><br>The picture of the day of Wikimedia Commons, with what it shows and who made it.</td></tr>
</table>

### Smart home

<table>
<tr><td width="50%" valign="top"><a href="plugins/dns-blocker"><img src="plugins/dns-blocker/picture.png" alt="DNS blocker on a panel" width="100%"></a><br><b><a href="plugins/dns-blocker">DNS blocker</a></b><br>How much your Pi-hole or AdGuard Home has blocked in the last 24 hours, with a chart.<br><sub>needs a key · asks an address of yours</sub></td><td width="50%" valign="top"><a href="plugins/home-assistant"><img src="plugins/home-assistant/picture.png" alt="Home Assistant on a panel" width="100%"></a><br><b><a href="plugins/home-assistant">Home Assistant</a></b><br>States of your devices from your own Home Assistant.<br><sub>needs a key · asks an address of yours</sub></td></tr>
</table>

<!-- end of the gallery -->

## Good to know

- **People have read every plugin here,** each version of it, and your panel installs only the files that were read. That is care and no guarantee: [SECURITY.md](SECURITY.md) says what it means.
- **Nothing updates by itself.** Your panel looks about once a day, when you open **Plugins**, and offers what is new.
- **The data belong to the services** that a plugin names on its page. Some are free only for private use.
- **The old Zero W** runs only plugins without a script. It refuses the others and says why.
- These plugins need Inkberry 0.2.0 or newer.

More: [guides for authors](docs/README.md) · [what plugins can do](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md) · [the licence](LICENSE) of this repository is MIT, and each plugin has its own beside it.
