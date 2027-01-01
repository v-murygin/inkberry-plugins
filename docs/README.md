# Guides for authors

A plugin is a folder. It says what data it needs and how its page looks; [Inkberry](https://github.com/v-murygin/inkberry) fetches the data, draws the page and handles the buttons. Most plugins are HTML and CSS with a small manifest and no code. You can write and try one on a Mac or Linux, without a Raspberry Pi and without a panel.

Do you only want to install one? Choose it in the [gallery](../README.md#gallery) or on your phone.

## Write one

- **By yourself:** [your first plugin](first-plugin.md), step by step
- **With an AI assistant:** [install the skill](assistants.md) and say what you want to see
- **From one that is here.** Copy the most similar and change it:

  | | |
  |---|---|
  | [countdown](../plugins/countdown/) | no data |
  | [launches](../plugins/launches/) | a source with an address, and two views |
  | [feed](../plugins/feed/) | a script that reads the feed that the user names |
  | [picture-of-the-day](../plugins/picture-of-the-day/) | a script, and a picture from the network |
  | [home-assistant](../plugins/home-assistant/) | a script that asks a device at home, with a key |
  | [sensors](../plugins/sensors/) | a script in Python that signs its requests to devices at home |

To look something up:

- [Ask a web service](web.md): [which language](web.md#which-language) for a script, keys, several requests, pictures, devices at home, each with an example
- [Design for e-ink](first-plugin.md#design-for-e-ink): what is easy to read on a wall
- [What `check` finds](first-plugin.md#what-check-finds-and-what-it-does-not): its messages, and what to do
- [Reference](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/reference.md): the manifest, data, the page, texts, scripts
- [Themes](https://github.com/v-murygin/inkberry/blob/main/docs/plugins/themes.md): the three looks, with every part, colour and icon

The last two are with the program, because its tests compare them with the code.

## Share it

| You want to | Do this |
|---|---|
| try it on your own panel | [drop it as a ZIP file](share.md#put-it-on-your-own-board) on the page **Plugins** |
| have it in "More plugins", which every Inkberry shows | [open a pull request or fill in a form](share.md#into-the-store) |
| give it to some people only | push it to a public repository of your own and [send the link](share.md#without-the-store). You need nobody's permission for that |
