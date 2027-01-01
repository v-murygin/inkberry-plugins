# DNS blocker

How much your Pi-hole or AdGuard Home has blocked in the last 24 hours, with a chart of the hours. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![19% of the requests blocked, the numbers of blocked and of all requests, and a bar for each hour](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find DNS blocker under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, which is your Pi-hole or AdGuard Home, once an hour. It gets the password that you enter. It reads only numbers: no names of sites and none of your devices.

With Pi-hole it signs in each time, and signs out again.

## What you can set

- **Which one you have:** Pi-hole 6 or newer, or AdGuard Home.
- **Address:** where you open its pages, such as `http://192.168.1.5`, or `http://192.168.1.5:3000` with a port. A Pi-hole with a certificate of its own needs the address with `http`.
- **User name:** only for AdGuard Home.
- **Password:** the one with which you open its pages. Leave it empty if there is none. For Pi-hole take an app password, above all if you sign in with a second factor: you get one there in the settings, under **Web interface / API**.

You can add it several times, each with an address of its own.

A hollow bar is all requests of an hour, and its filled part is what was blocked. With AdGuard Home that is what the filters, the protection from dangerous sites and the one from sites for adults have stopped together. It has to keep its statistics for 24 hours or longer. If blocking is switched off, the page says so.

## Not tried yet

It was written from the documentation of Pi-hole and AdGuard Home and tried with made-up answers, not with a real one of either.

## Licence

MIT, see [LICENSE](LICENSE). Pi-hole and AdGuard Home belong to their makers, who have nothing to do with this plugin.
