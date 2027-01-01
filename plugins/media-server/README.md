# Media server

What was added lately to your own [Jellyfin](https://jellyfin.org/), [Plex](https://www.plex.tv/) or [Navidrome](https://www.navidrome.org/), with the covers, or what plays there now. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The poster of The Cameraman from 1928, and four smaller posters that are also new](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Media server under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, which is your server, every 15 minutes: what plays, what is new, and up to five covers. It gets the key that you enter, and with Navidrome the user name. It changes nothing there.

## What you can set

- **Your server:** Jellyfin, Plex, or Navidrome. Other servers that speak Subsonic may work with the last choice if they take their questions by POST.
- **Address:** where you open it, such as `http://192.168.1.10:8096` for Jellyfin, `http://192.168.1.10:32400` for Plex and `http://192.168.1.10:4533` for Navidrome. If Plex allows only secure connections, set them to **Preferred** in its settings under **Network**, or begin the address with `https://`.
- **If the server has a certificate of its own:** enter `https://` and its number at home, such as `https://192.168.1.10:32400`. The page of the plugin then shows the fingerprint of the certificate. Compare it with the one of your server, for example in the details of the certificate in the browser of the computer on which it runs, and press the button to trust it. Until then your panel sends it nothing, not even the key.
- **What opens it:**
  - Jellyfin: an API key, from the **Dashboard** under **API Keys**.
  - Plex: your token. Plex explains [how to find it](https://support.plex.tv/articles/204059436-finding-an-authentication-token-x-plex-token/). Whoever has it can do with your server all that you can. Plex says that a token found this way is valid only for a time: when the page of the plugin says that Plex refused it, look for the new one.
  - Navidrome: your user name and your password. You can make a user of its own for the panel.
- **Show what is playing now:** films, episodes or songs of everybody who uses the server. It is up to 15 minutes old, so it suits films better than songs. What is paused does not count. Switch it off to see only what is new.

Several new episodes of a series are one entry. What has no cover appears with its name.

## Not tried yet

Jellyfin and Navidrome were tried with their public demo servers, and Jellyfin 12.4 also with an API key. Plex was written from its documentation and tried only with made-up answers. A server with a certificate of its own was not tried.

## Licence

MIT, see [LICENSE](LICENSE). The servers belong to their makers, who have nothing to do with this plugin.

The film posters in `samples/` are in the public domain in the United States, from Wikimedia Commons: [The Cameraman](https://commons.wikimedia.org/wiki/File:The_cameraman_poster.jpg), [The Lost World](https://commons.wikimedia.org/wiki/File:The_Lost_World_(1925)_-_film_poster.jpg), [The Phantom of the Opera](https://commons.wikimedia.org/wiki/File:Phantom_of_the_opera_1925_poster.jpg), [The Thief of Bagdad](https://commons.wikimedia.org/wiki/File:Fairbanks_Thief_of_Bagdad_1924_Miner_Co_Poster.jpg) and [Sherlock Jr.](https://commons.wikimedia.org/wiki/File:Sherlock_jr_poster.jpg) The covers of the music are drawn for this plugin, and its names are made up.
