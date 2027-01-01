# AI usage

What you have spent on an AI service this month and today, with a bar for each day, or how much of your Claude or Codex subscription is used. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![54.94 dollars spent this month at Anthropic, 2.87 today, 48.2 million tokens, and a bar for each day](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find AI usage under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. That is only for the limits of a subscription. Press **Install** there once more.

## What it asks

Only the service that you choose, once an hour. It gets your key, reads numbers and changes nothing, and learns the internet address of your home. Asking costs nothing.

- `api.anthropic.com`: the costs and tokens of your organization in this month.
- `api.openai.com`: the same for OpenAI.
- `openrouter.ai`: what your key has spent, and what is left.
- The address that you enter: a small file with the limits of your subscription.

## What you can set

**What to show**, and its **key**. Each service has a field of its own, so a key goes to no other one.

- **Anthropic** needs an admin key, which begins with `sk-ant-admin`. You get it in the [Console](https://platform.claude.com/settings/admin-keys), and only if your account is an organization there: an individual one first sets one up, in the settings under **Organization**. The Team plan of claude.ai has none.
- **OpenAI** needs an [admin key](https://platform.openai.com/settings/organization/admin-keys), which only an owner of the organization can make. Let it only read, if it lets you choose.
- **OpenRouter** needs no special key: it shows what the key that you enter has spent. If that key has a limit, you see what is left of it, and otherwise the credit of your account, if the key may see it.

An admin key can do much: whoever has it can, for example, manage the keys of the others. Make one only for this plugin, with an end if you can set one, and delete it when you no longer need it.

The services count days and months in UTC. Anthropic needs up to some hours, sometimes a day, until a number is there, so today is often too low. OpenAI counts as tokens only those of texts, but the costs are all of them.

You can add it several times, one for each service.

### The limits of a subscription

Claude Pro and Max, and ChatGPT with Codex, have a limit for five hours and one for a week. No key can read them, and the plugin does not want the sign-in of your programs. But both programs give the numbers out themselves. You put them into a file on your computer, and the panel reads it in your home network. Nothing else is in the file.

**Claude Code** hands the numbers to its [status line](https://code.claude.com/docs/en/statusline). You need [jq](https://jqlang.org). Put this into `~/.claude/settings.json`:

```json
{
  "statusLine": {
    "type": "command",
    "command": "mkdir -p ~/ai-limits; jq -c 'select(.rate_limits) | {rate_limits}' > ~/ai-limits/new && [ -s ~/ai-limits/new ] && mv ~/ai-limits/new ~/ai-limits/claude.json; echo"
  }
}
```

If you have a status line already, add to its script what writes the file. The numbers are from the last answer that Claude Code got. What you use on claude.ai since then is missing until you use Claude Code again.

**Codex** answers through its [app server](https://developers.openai.com/codex/app-server). Let this run now and then, for example with `cron`:

```sh
mkdir -p ~/ai-limits
(printf '%s\n' '{"method":"initialize","id":0,"params":{"clientInfo":{"name":"limits","title":"Limits","version":"1.0.0"}}}' \
  '{"method":"initialized","params":{}}' '{"method":"account/rateLimits/read","id":1}'; sleep 10) |
  codex app-server | jq -c 'select(.id == 1 and .result) | {rateLimits: .result.rateLimits}' > ~/ai-limits/new-codex &&
  [ -s ~/ai-limits/new-codex ] && mv ~/ai-limits/new-codex ~/ai-limits/codex.json
```

Then let the computer give out this one folder:

```sh
python3 -m http.server 8765 --directory ~/ai-limits
```

Everybody in your home network can now read the percentages. Choose **Claude** or **Codex** in the plugin and enter the address, such as `http://192.168.1.20:8765/claude.json`. While the computer is off, the panel keeps what it read last. A limit whose time is over stands at 0%.

## Not tried yet

It was written from the documentation of the services and tried with made-up answers. With real addresses only the refusal of a wrong key was tried, not a real admin key. The two commands for the subscriptions were tried only with the examples from the documentation, not with a real subscription.

## Licence

MIT, see [LICENSE](LICENSE). The numbers in the pictures are made up. Anthropic, Claude, OpenAI, Codex and OpenRouter belong to their makers, who have nothing to do with this plugin.
