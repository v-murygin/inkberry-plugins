# YouTube channel

How many subscribers, views and videos a channel on YouTube has, and its newest video. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![128K subscribers in large letters, with the views and videos of the channel, and below them its newest video](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find YouTube channel under **More plugins** and press **Install**.

## What it asks

- `www.googleapis.com`, the official interface of YouTube: the numbers of the channel, the list of its last uploads, and the numbers of those, every 3 hours. It gets your key and the channel that you enter.

That takes about 24 of the 10,000 units that Google gives each key a day for nothing.

## What you can set

- **Key for the YouTube Data API v3.** It is free and needs a Google account, but no card:
  1. Open [console.cloud.google.com](https://console.cloud.google.com/) and make a project.
  2. Find **YouTube Data API v3** under **APIs & Services**, **Library**, and press **Enable**.
  3. Under **APIs & Services**, **Credentials**, press **Create credentials** and choose **API key**. Restrict it to the YouTube Data API v3, and to no site or app.
- **Channel:** its name with the @, such as `@YouTube`, or the address of its page.

You can add it several times, each with a channel of its own.

YouTube gives the subscribers only in three digits, so 128,431 are 128K. If the channel hides them, the views stand in their place. A video that is only announced is left out. Short videos count as videos too.

## Not tried yet

It was written from the documentation of YouTube and tried with made-up answers, not with a real key. The channel in the picture does not exist.

## Licence

MIT, see [LICENSE](LICENSE). The data are from [YouTube](https://www.youtube.com/). Who uses this plugin agrees to the [terms of YouTube](https://www.youtube.com/t/terms); the [privacy policy of Google](https://policies.google.com/privacy) says what Google learns. This plugin is not made by YouTube.
