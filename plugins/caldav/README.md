# Calendar with a password

The next events from calendars behind a name and a password: Nextcloud, iCloud, Fastmail, Synology, Radicale, Baikal and others that speak CalDAV. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The sheet of Tuesday 29 December, and beside it the events of this day and of the next ones](picture.png)

If your calendar gives out a secret link, as Google and Outlook do, you need no plugin: enter the link on the page **Calendars**, and every plugin can use it.

## Install

On your phone, open **Plugins** on the pages of your panel, find Calendar with a password under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

- The address that you enter, which is your calendar server, every 30 minutes: which calendars you have, and the events of the next 30 days. It gets the name and the password that you enter.
- `*.icloud.com`, only if you use iCloud: Apple keeps the calendars of each person on a host with a number, such as `p42-caldav.icloud.com`.

It only reads. It changes nothing in your calendars, and sends their events to nobody.

## What you can set

- **Address:** that of the server is enough. The plugin finds your calendars there by itself. The address of a single calendar shows only this one.

  | Yours | Address | Password |
  |---|---|---|
  | iCloud | `https://caldav.icloud.com` | An app-specific password: on [account.apple.com](https://account.apple.com/), under **Sign-In and Security**. The name is the email address of your Apple Account. |
  | Nextcloud | `https://cloud.example.com` | An app password: in the settings, under **Security**. If it is not found: `https://cloud.example.com/remote.php/dav` |
  | Fastmail | `https://caldav.fastmail.com` | An app password: in the settings, under **Privacy & Security**. The name is your whole email address. |
  | Synology | The CalDAV address that Synology Calendar shows for a calendar | That of your account there |
  | Radicale | `http://192.168.1.5:5232` | That of your account there |
  | Baikal | `https://example.com/dav.php` | That of your account there. In its settings, **WebDAV authentication type** has to be **Basic**. |

- **User name** and **password:** take a password only for this app wherever the server offers one. You can end it there without changing your own. With an address that begins with `http://`, others in the same network could read it.
- **Only these calendars:** their names, with commas between them. Empty: all of them, up to 12. If a name is wrong, the page says that it has no data from it.

You can add it several times, each with an account or calendars of its own.

Repeated events, exceptions from them, whole days and other time zones are understood. Cancelled events are left out. If an event names a time zone that its entry does not explain, the time is taken as that of your panel. If one calendar does not answer, the others are shown, and the page names the missing one.

## Not tried yet

It was tried with a real Radicale 3.9. It follows the standard that the others follow too, but nobody has tried it yet with an account at iCloud, Fastmail, Nextcloud, Synology or Baikal.

## Licence

MIT, see [LICENSE](LICENSE). The servers belong to their makers, who have nothing to do with this plugin.
