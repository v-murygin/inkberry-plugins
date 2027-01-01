# UPS

The battery, the load and the time left of your uninterruptible power supply, and a large warning when it runs on battery. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![100% charged, on mains power, would last 45 minutes at a load of 23%, and a drawn battery](picture.png)

It needs [PeaNUT](https://github.com/Brandawg93/PeaNUT), a free program that shows what Network UPS Tools (NUT) knows about your UPS.

## Install

On your phone, open **Plugins** on the pages of your panel, find UPS under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, which is your PeaNUT, every five minutes. It gets the name and the password that you enter. It only reads: it cannot switch or test anything.

## What you can set

- **Address:** where you open PeaNUT, such as `http://192.168.1.5:8080`.
- **Name of the UPS:** only if you have several, as it is called in NUT, such as `ups`. Without it you see the first one.
- **User name** and **password:** those with which you open PeaNUT. Leave them empty if it runs with `AUTH_DISABLED`.

You can add it several times, one for each UPS.

On mains power the page shows how long the battery would last, rounded to five minutes. When the power is out, a large warning takes its place, with the minutes that are left. It appears up to five minutes later, and only if the panel and your network still have power, so connect them to the UPS too. It is no replacement for a program that shuts your computers down in time.

It also says if the battery has to be replaced or is nearly empty, and if too much is plugged in. What a UPS does not tell is left out.

## Not tried yet

It was written from the documentation and the source code of PeaNUT and tried with made-up answers, not with a real UPS.

## Licence

MIT, see [LICENSE](LICENSE). PeaNUT and Network UPS Tools belong to their makers, who have nothing to do with this plugin.
