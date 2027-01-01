# Inbox

Messages and values that others send to the panel: your phone, a script, Node-RED, Home Assistant or a sensor. They go through [ntfy](https://ntfy.sh/), a simple service for messages, or through a server of ntfy of your own. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A message in large letters with two earlier ones below it, and beside it the values of a greenhouse and of a day with sport](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Inbox under **More plugins** and press **Install**.

Then think of a **topic**: a name of up to 64 letters, digits, `-` and `_`. **Whoever knows the name of a topic on ntfy.sh can read everything in it and write into it, and so onto your panel.** So take a long one that nobody can guess, such as `kitchen-7Qm2xVb94LtR`, tell it only to those who shall write, and send no secrets. For more, ntfy has protected topics with an account, and you can run a server of your own.

## Send something

Take your own topic for `TOPIC`.

**A message,** from any computer:

```sh
curl -H "Title: Parcel" -d "It is at the neighbours." https://ntfy.sh/TOPIC
```

With `-H "Priority: high"` it is marked as urgent.

**Values:** send a JSON object with names and values as the message. It becomes a table, with up to 10 lines. The title is its name, and newer values under the same title take the place of the older ones. A value such as `412/600 kcal` gets a bar that shows how much of it is done.

```sh
curl -H "Title: Greenhouse" -d '{"Temperature": "21.4 °C", "Humidity": "63 %", "Door open": false}' https://ntfy.sh/TOPIC
```

A single value, and nothing else in the topic, stands in very large letters.

**iPhone,** in the app Shortcuts: add the action **Get Contents of URL** with the address `https://ntfy.sh/TOPIC`. Open its details, choose the method **POST**, and add a header `Title` with the text `Health`. Under **Request Body** leave **JSON** and add a field for each value, such as `Move` with the text `412/600 kcal`; the numbers can come from actions before it, such as **Find Health Samples**. Let an automation run the shortcut every hour. For a message in words, take the address `https://ntfy.sh` without the topic, no header, and the fields `topic`, `title` and `message`.

**Any phone:** the app or the page of ntfy can write into a topic too.

**Node-RED:** a node **function** and after it a node **http request** with the method **POST** and the address `https://ntfy.sh/TOPIC`. In the function:

```js
msg.headers = { Title: "Greenhouse" };
msg.payload = JSON.stringify({ "Temperature": msg.payload + " °C" });
return msg;
```

**Home Assistant,** in `configuration.yaml`:

```yaml
rest_command:
  panel:
    url: https://ntfy.sh/TOPIC
    method: post
    headers:
      Title: "{{ title }}"
    payload: "{{ message }}"
```

Then an automation calls it:

```yaml
action: rest_command.panel
data:
  title: Washing machine
  message: It has finished.
```

## What it asks

- `ntfy.sh`, every 2 minutes: what is new in your topic. It learns the topic and the internet address of your home. With a server of your own it asks that one instead.

It only reads. ntfy.sh keeps messages for 12 hours, and the plugin keeps none itself. While there is nothing in the topic, the page is skipped.

## What you can set

- **Topic:** the name from above.
- **How long a message stays:** 1, 3 or 12 hours. 3 days work only with a server of your own that keeps messages that long (`cache-duration`).
- **Your own ntfy server:** its address, such as `https://ntfy.example.com`. Leave it empty for ntfy.sh.
- **Access token:** only for a protected topic. You get one on the page of ntfy under **Account**, **Access tokens**.

You can add it several times, each with a topic of its own.

ntfy.sh is free for 250 messages a day. Values that are sent every 10 minutes are 144.

## Not tried yet

It was tried with ntfy.sh and a topic without protection. An access token, a server of one's own and the examples for the iPhone, Node-RED and Home Assistant were written from the documentation.

## Licence

MIT, see [LICENSE](LICENSE). ntfy is made by Philipp C. Heckel and others, who have nothing to do with this plugin.
