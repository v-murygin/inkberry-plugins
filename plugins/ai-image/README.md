# AI picture

Once a day, or when you press the button, an AI service draws what you have written. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A fox sits on a dark hill under a large yellow moon](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find AI picture under **More plugins** and press **Install**.

You need a key of one of these services. The key and the bill are yours.

| Service | One picture, December 2026 | Where to get the key |
|---|---|---|
| OpenAI | about 2 US cents | [platform.openai.com/api-keys](https://platform.openai.com/api-keys). You pay in advance. For some models OpenAI first wants to verify who you are. |
| Google Gemini | about 1.7 US cents | [aistudio.google.com/apikey](https://aistudio.google.com/apikey), for a project with billing: pictures are not in the free part. |
| Pollinations | about 0.4 US cents | [enter.pollinations.ai/keys](https://enter.pollinations.ai/keys) |
| Cloudflare Workers AI | nothing, within the free 10,000 neurons a day | [dash.cloudflare.com](https://dash.cloudflare.com), **Workers AI**, **Use REST API**. You need the account ID beside it too. |

Read the terms of the service before you take its key: Google, for example, wants you to be 18 or older, and means its interface for work and business, not for private use.

These are the prices of the models that the plugin takes by itself. They change: look at those of [OpenAI](https://developers.openai.com/api/docs/pricing), [Gemini](https://ai.google.dev/gemini-api/docs/pricing), [Pollinations](https://gen.pollinations.ai/models) and [Cloudflare](https://developers.cloudflare.com/workers-ai/platform/pricing/). Set a limit for your spending at the service as well, if it has one.

## What it asks

Only the service that you choose. It gets your key and what you have written, and learns the internet address of your home.

- `api.openai.com`, `generativelanguage.googleapis.com`: what was ordered already, then the order, and its picture when it is ready.
- `gen.pollinations.ai`: what the key has used in these days, and the picture. It lies there at an open address made of your words, so write nothing private.
- `api.cloudflare.com`: the picture.

It asks once a day and when you press the button. OpenAI and Gemini take the order at half the price and draw when they have time: often within minutes, at the latest within a day or two. Until then the panel keeps the picture from before and looks again after 1, 2, 4 and more minutes, at most every half hour.

## What you can set

- **Who draws** and its **key**. Each service has a field of its own, so a key goes to no other one. Cloudflare needs your **account ID** too.
- **What to draw:** in any language. Several ideas with `;` between them take turns.
- **Style:** the first four have large shapes and strong colours, which suit a panel with six colours or with two. **Only my words** adds nothing.
- **Pictures a day, at most:** see below.
- **Another model:** the name as the service writes it. Without one it is `gpt-image-2.6-flare`, `gemini-nano-banana-3`, `tongyi-mai/z-image-turbo` or `@cf/black-forest-labs/flux-1-schnell`. Another one can cost more. Not for Cloudflare.

### Never more than you allow

The button makes a new picture only as long as the number of today is not reached. Then it shows the last one again. Loss of power, an error or a new version of Inkberry change nothing about that, because the plugin counts at the service:

- **OpenAI and Gemini** have a list of your orders. All panels and all copies of this plugin with the same key count together; only two panels that ask in the same second can each order one. What has failed costs nothing and does not count, but the same words are not tried again on the same day. If the list is too long to be read, the plugin orders nothing and says so. At Gemini it deletes its own orders after four days, to keep the list short.
- **Pollinations** keeps what it has drawn and gives it again for nothing. All pictures of today that were made with the same key count together, also those of other programs, so make a key only for this plugin. If its list is late, two copies that ask at the same moment can draw one more.
- **Cloudflare** always makes the same one picture out of a day and your words, so there is one a day. It is drawn again when you press, for about 60 of the 10,000 free neurons. When they are used up, Cloudflare refuses until the next day; only who has a paid plan there pays from then on, about 0.06 US cents for each press. Another model is not possible here, because Cloudflare has no list to count by.

For one picture a day on several pages, add the plugin once and use it there. To see new words today, allow one more.

## Not tried yet

It was written from the documentation of the services and tried with made-up answers. With real addresses only the refusal of a wrong key was tried, and with Pollinations also what comes for a picture that is there and for one that is not. Nobody has paid for a picture with it yet.

## Licence

MIT, see [LICENSE](LICENSE). The fox in `samples/fox.jpg` and `picture.png` was drawn for this plugin and has the same licence. No AI service has made it, so yours will look different. Whose the pictures are that you order, stands in the terms of the service.
