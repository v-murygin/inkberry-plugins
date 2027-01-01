# With an AI assistant

Inkberry has a skill for AI assistants: the folder [skills/inkberry-plugin](../skills/inkberry-plugin/), with everything that they have to know to write a plugin, to check it and to bring it into the store. It has the open form [Agent Skills](https://agentskills.io/), which Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and many others read.

## Install the skill

In the folder where you want to write the plugin, such as [a copy of this repository](first-plugin.md#make-the-plugin), with [Node.js](https://nodejs.org/) on your computer:

```sh
npx skills add v-murygin/inkberry-plugins
```

It asks for which assistant, and puts the folder where this one looks for skills. In a copy of this repository, leave what it has made there out of your commit. `npx skills update` fetches a newer version later. The program [skills](https://github.com/vercel-labs/skills) is made by Vercel and not by us; it counts installations, unless you put `DISABLE_TELEMETRY=1` in front.

**Without Node.js**, copy the folder yourself:

```sh
git clone --depth 1 https://github.com/v-murygin/inkberry-plugins
mkdir -p .agents/skills
cp -R inkberry-plugins/skills/inkberry-plugin .agents/skills/
```

Claude Code looks in `.claude/skills/` instead of `.agents/skills/`.

## Say what you want to see

Start the assistant anew and describe it, for example:

> Make an Inkberry plugin that shows the next three departures from my stop. The data are at this address: …

> Make an Inkberry plugin that shows my open tasks from this service. It needs a key. This is its documentation: …

It asks what is missing, writes the plugin, draws it and looks at the pictures. For that it needs the program `inkberry` and tells you how to get it.

**If the service needs a key,** keep it to yourself. You put it into the environment of a terminal, and `inkberry load` asks the service there; [web.md](web.md#try-it) says how. The assistant gets what it prints, in which the key is replaced by "…". Look through it first, because the rest of the answer can be private as well.

## In a chat window

Attach the file [format.md](../skills/inkberry-plugin/references/format.md), which you can also [download](https://github.com/v-murygin/inkberry-plugins/raw/main/skills/inkberry-plugin/references/format.md), and say: "Read this, then write a plugin that shows …". You save the files, run the commands that it names, and send back what they print, together with two or three pictures.

Without the program, pack the folder of the plugin as a ZIP file and drop it on the page **Plugins** of your panel, under **From a link or a file**. If something is wrong, it stands there, and you can send that back.

## Before you use the result

Look at what the plugin may do. The panel shows it before you install one from a link or a file, and on your computer it stands in `plugin.toml`: the `[[sources]]` and `sites` are the sites and devices that it asks. Read a script that asks too: it can send the settings, also a key, to each of these sites. Do not give an assistant keys or links to your calendars.
