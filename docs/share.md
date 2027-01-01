# Try and share a plugin

- [Put it on your own board](#put-it-on-your-own-board)
- [Several plugins on your computer](#several-plugins-on-your-computer)
- [Make it ready for others](#make-it-ready-for-others)
- [Into the store](#into-the-store)
- [Without the store](#without-the-store)
- [A new version](#a-new-version)
- [What people see before they install it](#what-people-see-before-they-install-it)
- [What a plugin can do](#what-a-plugin-can-do)

## Put it on your own board

1. Pack the folder of the plugin as a ZIP file. If it lies on GitHub, GitLab or Codeberg, its link is enough.
2. On the phone or the computer, open **Plugins** and go to **From a link or a file**. Paste the link, or choose the file.
3. The page shows a picture of your first sample and what the plugin may do. A mistake in the plugin stands there too, with the message for you.
4. Press **Install**, then choose its look and its hours and add it.

A new version goes the same way. What the user has set stays, as long as the keys are the same.

**By hand.** Inkberry reads plugins from the folder `plugins/` beside its settings: in the folder that you name in `inkberry run`, or in `/var/lib/inkberry` if [the installer](https://github.com/v-murygin/inkberry/blob/main/docs/install.md) has set it up as a service. So you can also copy one there:

1. Copy the folder of the plugin to the board, for example with `scp -r rates me@inkberry.local:`.
2. On the board, put it into `plugins/`, keep its name, and start Inkberry anew:

   ```sh
   sudo mkdir -p /var/lib/inkberry/plugins
   sudo cp -R rates /var/lib/inkberry/plugins/
   sudo chown -R _inkberry: /var/lib/inkberry/plugins
   sudo systemctl restart inkberry     # waits for the end of a refresh, up to two minutes
   ```

3. On the phone, open **Plugins** and add it.

Delete the old folder first if a new version has fewer files. A plugin with the name of a built-in one, with a broken manifest or in a folder with another name is refused. It then stands under "You can add" with a mark that says why, and "Check again" there reads the folder once more.

## Several plugins on your computer

Put a list into a file beside the folders of the plugins and run `inkberry dev list.toml`:

```toml
[[screens]]
id = "rates"          # any name, once in the list
plugin = "rates"
theme = "board"       # optional
settings = { base = "usd", quotes = "EUR,GBP" }
```

[The one that comes with Inkberry](https://github.com/v-murygin/inkberry/blob/main/crates/inkberry/starter/list.toml) shows what else belongs in it, such as the `[place]` for the weather and the time zone, and calendars. A key of the type `secret` comes from the environment, as for [`inkberry load`](web.md#try-it). If two screens need different ones, write `secrets = { token = "…" }` beside `settings`, and give that list to nobody. The page also names settings that do not fit.

## Make it ready for others

1. In `plugin.toml`, add `version`, `author`, `licence`, `category` and, if there are sources, `[credit]`. [The reference](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md#the-manifest) says what they mean.
2. Put the text of the licence into a file `LICENSE`, and write a `README.md` with a picture, with what the plugin asks and, if it needs a key, where people get one.
3. Take an id that says what the plugin shows, such as `exchange-rates`, and that is not in [plugins/](../plugins/) yet. People can have only one plugin with an id, so for one that stays [outside the store](#without-the-store) take one that nobody else will take, such as `rates-frankfurter`.
4. Let the program draw the picture for the list and say what is missing:

   ```sh
   inkberry catalog picture rates     # draws the first sample, by its name, as rates/picture.png
   inkberry check rates --publish
   ```

   Lines with `for others:` name what every plugin needs, and `check` then ends with status 1. Lines with `for the list:` name what the store wants as well. They do not change the status, so look for them.
5. Look through all files for keys, private addresses and names, above all through samples that `inkberry load` has written.

## Into the store

The store is this repository. Everybody sees its plugins on the phone, under **Plugins**, **More plugins**. There are two ways in, and [CONTRIBUTING.md](../CONTRIBUTING.md) has the steps of both:

| | By a pull request | By a form |
|---|---|---|
| for you if | you know Git, or want no repository of your own | the plugin lives in a repository of your own, and shall stay there |
| what you do | put the folder into `plugins/` and [open a pull request](../CONTRIBUTING.md#the-other-way-a-pull-request) | [send its link](../CONTRIBUTING.md#the-short-way-give-its-link) |
| what happens | a check runs and says what is missing | the same check answers in a comment, and then we copy the files here |

Either way people then **read the files**: whom the plugin asks, what it sends there, and every line of a script. [What we look at](../CONTRIBUTING.md#what-we-look-at) has the whole list. So leave a script readable, not packed.

Once it is in, the list is made anew by itself. Nobody writes it: the place among the categories follows from `category`, the words from your texts, and the picture is your `picture.png`. Panels fetch the list about once a day, when somebody opens **Plugins**.

## Without the store

Anybody can install a plugin by the link of its Git repository or as a ZIP file, under **From a link or a file**. Nothing has to be built or released, and nobody has to agree.

1. [Make it ready](#make-it-ready-for-others), then commit and push it to a public repository on GitHub, GitLab or Codeberg.
2. Check the link and not only the folder:

   ```sh
   inkberry check https://github.com/OWNER/REPOSITORY --publish
   ```

   It fetches the plugin as a board does and prints what people will read about it. So it finds a repository that is private, or a file that was not committed. If the plugin has a script, it leaves out the pictures on a Mac and on most other computers, because nothing there shuts in the script of a stranger. Look at them with the folder: `inkberry render rates`.

| A link works if | |
|---|---|
| the repository | is public and has at most 20 MB packed, 100 MB unpacked |
| `plugin.toml` | lies at its top or at most three folders deep |
| several plugins in one repository | are at most 20, together 4 MB. A link to the folder of one leads to this one |
| `inkberry check` | finds no problems |

A board keeps at most 40 plugins by others, together 8 MB.

## A new version

Raise `version`: boards offer an update only if the number is higher. Keep the id and the keys of the settings, because what people have entered lies under them.

- **In the store** a new version goes one of the [two ways](#into-the-store), like the first one, because each version is read. Until then the list offers the old one.
- **Without the store** commit and push. Your work in between bothers nobody as long as the number stays. A link to a tag always leads to that version, so give the link of the repository.

Boards look about once a day, when somebody opens **Plugins**. Nothing updates by itself. If the new version asks for more than the old one, that stands first, and people have to allow it. Whoever has installed the plugin from the list gets new versions from the list, and whoever has it by its link gets them from there.

**If you use a key of the manifest that came with a later Inkberry**, name that version in `inkberry`. An older program then says that it needs a newer one, instead of calling your plugin mistaken. `check --publish` tells you when that is so. `sites`, `load` and the settings `secret` and `address` need `inkberry = "0.2.0"`; `prefill`, `help`, a setting that `needs` another one and the shared data `air` need `inkberry = "0.2.1"`.

## What people see before they install it

It is read from your manifest, so you declare nothing: each site and each device at home with what it learns, and whether the plugin reads calendars, knows the place, shows photos, keeps what people write or has a script. If a source has `load`, a line of its own says that the script can send on what people enter, with the names of all your settings, because it could do so at each site. A `*.example.com` is shown as every site that ends in it.

**In the list** this stands in a few words on the card, beside the button, also whether the plugin needs a key. One press installs it. **From a link or a file** a page with all of it comes first.

A device at home needs a tick of its own, and so does an address that people type, in the list too. So leave out what the plugin can do without: a plugin that asks for little is installed with one press, and with an easy mind.

## What a plugin can do

Everything that the page names before installing, and no more: it asks only the sites and devices in its `[[sources]]` and `sites` and the addresses that you type, sees calendars, a place and photos only if `uses` names them, and its page and scripts reach no file, no network and no other program. A script that asks a web service only says what it wants to know, and Inkberry sends the request if the plugin may ask there. That last limit is set by the kernel, on a Raspberry Pi with a 64-bit system. On your own computer it is missing, so try there only what you trust. What is copied by hand counts as allowed, so read the `[[sources]]` and `sites` of a stranger's plugin first.

What the limits do not change: a site learns when it is asked, the internet address of the home and the settings in the address. A plugin with `sites` can send each of them everything that it gets from its settings, also a key. A picture can say what is not true. A key in a setting of the type `secret` is not shown again, but it lies readable in the settings file on the board. In a setting of the type `text`, whoever is signed in can read it.
