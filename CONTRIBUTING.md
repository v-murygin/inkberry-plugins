# Bring a plugin into the store

Every plugin is a folder in [plugins/](plugins/). Once it is there, each Inkberry offers it on the phone, usually within a day. You need no Raspberry Pi and no panel.

You have no plugin yet? [Your first plugin](docs/first-plugin.md) shows how to make one, and [assistants.md](docs/assistants.md) how to let an AI assistant write it.

## The short way: give its link

Your plugin stays in a repository of your own, on GitHub, GitLab or Codeberg.

1. Fill in the [form for plugins](https://github.com/v-murygin/inkberry-plugins/issues/new?template=plugin.yml) with the link of the folder that has `plugin.toml`.
2. A few minutes later a comment says what is missing. Push the correction and edit the issue: every edit starts the check again.
3. We copy the files here, read them, and the plugin is in the store.

A new version goes the same way.

## The other way: a pull request

1. Fork this repository and make a folder `plugins/ID/`. The id is what you would call it in one or two words, such as `exchange-rates`.
2. Write the plugin, or copy one that is similar and change it. `version`, `author`, `licence`, `category` and a file `LICENSE` have to be there, and `[credit]` if its data come from a service. `README.md` says what it shows, whom it asks and what people can set.
3. Make it ready. You need the program `inkberry`; [first-plugin.md](docs/first-plugin.md#get-the-program) says how to get it.

   ```sh
   inkberry load plugins/ID --sample day   # only if it has sources: a real answer for the sample
   tools/ready ID                          # draws the picture, checks everything, brings the gallery up to date
   ```

   It has to say `no problems`, and no line may begin with `for the list:`. `tools/ready` goes on after such a line, but the check of the pull request does not.

4. Look at the pictures of `inkberry render plugins/ID`, also at the upright and the black and white ones.
5. Open the pull request. The same check runs there and says what is missing.

To change a plugin, raise its `version`, or nobody gets the change. Keep its id and the keys of its settings: what people have entered lies under them.

## What we look at

- **One fact that can be read from two metres away.** A panel on a wall is no screen.
- **It asks for little.** Every site, setting and permission is needed for what it shows. A key goes only to the service that it is for.
- **The service allows it.** Its terms permit this use, and the plugin names it as they ask.
- **The script can be read.** Nobody can check what is packed or made hard to read.
- **Nothing private, and nothing that belongs to others:** no keys, names, addresses, logos or foreign brands as its own name.
- **No code from projects under the GPL.**
- **Each setting is clear by its label alone,** with an example if it wants a certain form. AI assistants set plugins too, and they do not see the page.
- Texts are in English. Other languages are welcome; people who lack theirs read English.

## For keepers

**An issue from the form** gets the label `ready to read` when the check has found nothing missing. Give it the label `take`: a few minutes later a comment has the link that opens a pull request with the files. Close the issue with it. If no comment comes, the run of the workflow [take](.github/workflows/take.yml) says why: it checks more than the link, such as letters that nobody sees. On a computer, `inkberry catalog take LINK plugins` and `tools/gallery` do the same.

**Read the files in the pull request,** never the page of the author, which can show others. The check prints what the plugin may do; `new:` was not there before. It refuses letters that nobody sees, and names file and line.

1. Sites and devices: is each of them needed, and what does it learn? A script with `load` can send all settings, also a key, to every host in `sites`. Refuse a `*.` below which anybody can have a site.
2. The script, line by line. It decides what people read, whom the board asks and what it sends. Refuse what you do not understand.
3. Name, sentence and picture: do they say what it shows?
4. A change of a plugin: does it come from the same author?

**After the merge** the workflow [publish](.github/workflows/publish.yml) makes the list anew and puts it on the branch [catalog](https://github.com/v-murygin/inkberry-plugins/tree/catalog), which the boards read. Nobody edits that branch.

**Which plugins stand first** under "More plugins", as long as they are not installed, is in [first.json](first.json), by their ids in order.

**To withdraw a plugin,** delete its folder and add it to `withdrawn.json`:

```json
[
  {
    "link": "https://github.com/v-murygin/inkberry-plugins/tree/main/plugins/free-clock",
    "sha256": "…",
    "why": "harmful"
  }
]
```

The link means every version from that place, `sha256` these files wherever they come from; one of the two is enough. `why` is `harmful`, `broken` or `rights`. Nobody can install it any more, and whoever has it reads the warning.

**A new version of Inkberry** stands in [inkberry.version](inkberry.version), in [docs/first-plugin.md](docs/first-plugin.md) and in [the skill](skills/inkberry-plugin/SKILL.md). The checks fetch the program of that version, or build it from the branch `develop` as long as it is not out.

**What the checks run** you can run as well: `tools/gallery --check`, `tools/documents` and `inkberry catalog check plugins --first first.json`.
