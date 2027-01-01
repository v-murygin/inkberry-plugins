# AI text

A question for the family, a thought, a poem, or whatever you ask for, written anew each day by an AI service and shown in letters as large as they fit. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A question for today in large letters: which sound from your childhood would you like to hear once more?](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find AI text under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. That is only for a service of your own, such as Ollama. Press **Install** there once more.

You need a key of one of these services, or a model at home. The key and the bill are yours.

| Service | One text, December 2026 | Where to get the key |
|---|---|---|
| Google Gemini | nothing in the free part, where Google may use what you write to improve its products. Otherwise far below 1 US cent. | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| OpenAI | far below 1 US cent. You pay in advance. | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| Anthropic | far below 1 US cent. You pay in advance. | [platform.claude.com](https://platform.claude.com), **API keys** |
| Ollama at home | nothing | none |

Read the terms of the service before you take its key. Google wants you to be 18 or older, and asks for the paid part when a program is made for people in the European Economic Area, Switzerland or the United Kingdom. Google and Anthropic mean their interfaces for work and business, not for private use.

A subscription to ChatGPT, Gemini or Claude is something else and gives no key. Prices change: look at those of [Gemini](https://ai.google.dev/gemini-api/docs/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) and [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing).

## What it asks

Only the service that you choose: `generativelanguage.googleapis.com`, `api.openai.com`, `api.anthropic.com`, or the address that you enter. It gets your key, what to write, the date and the language of your panel, and learns the internet address of your home.

It asks for one text a day, and for another one each time you press the button, after a restart and when you look at changed settings. After an error it tries again after 1, 2, 4 and more minutes, at most every half hour. Each of these questions is a small request that the service counts.

## What you can set

- **What to write:** a question for the family, a thought, a poem, a joke or a fact, in the language of your panel. Each time it has another subject. Or what you ask for yourself.
- **Your own request,** if you have chosen that: such as `An idea for dinner with what is in season` or `One sentence to practise Spanish, and its translation`. The answer comes in the language of your request, and has at most 600 letters.
- **Who writes**, and its **key**. Each service has a field of its own, so a key goes to no other one.
- **Another model:** the name as the service writes it. Without one it is `gemini-3.5-flash-lite`, `gpt-6-luna` or `claude-haiku-5-5`, small and cheap ones.
- **Address** and **name of the model,** with another service. It has to speak like OpenAI (`/v1/chat/completions`), as Ollama, LM Studio, llama.cpp and many services do. For Ollama that is `http://192.168.1.20:11434`, and the model for example `gemma3:4b`. Ollama has to listen in your network, not only on its own computer: see [its questions and answers](https://docs.ollama.com/faq).

An answer has to come within 20 seconds. The first one of a model at home can take longer, because it has to be loaded; the next try a minute later then finds it ready. If not, take a smaller model.

You can add it several times, each with another request.

The text is not checked by anybody. A fact can be wrong.

## Not tried yet

It was written from the documentation of the services and tried with made-up answers. With real addresses only the refusal of a wrong key was tried, not a text that somebody has paid for, and no Ollama.

## Licence

MIT, see [LICENSE](LICENSE). The texts in `samples/` were written for this plugin, not fetched from one of the services.
