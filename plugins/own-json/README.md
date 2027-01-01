# Your own values

Up to six values out of any JSON of your own: from Node-RED, a sensor, a script or a service that has no plugin. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A page with 18.5 °C in the greenhouse in large, and below it the humidity, the water tank, the last rain and the day to water the lemon](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Your own values under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, every 5 minutes, and sends the key along if you enter one. Look up how often a service may be asked before you use the address of somebody else.

## Set it up in two steps

1. Enter only the **address** and look at the page. It shows the first six values that it finds, each with its path.
2. Write a line for each value that you want: `name = path unit`. The first line is the large one.

For this JSON:

```json
{
  "greenhouse": { "temperature": 18.46, "humidity": 71 },
  "tank": { "last rain": "2026-12-31T05:10:00+01:00" },
  "plants": [{ "name": "Lemon", "water": "2027-01-03" }]
}
```

| Line | On the page |
|---|---|
| `Greenhouse = greenhouse.temperature °C` | Greenhouse, 18.5 °C |
| `Humidity = greenhouse.humidity %` | Humidity, 71 % |
| `Last rain = tank."last rain"` | Last rain, 05:10 |
| `Water the lemon = plants.0.water` | Water the lemon, 3 Jan |

- A point leads one step down. Entries of a list are counted from 0: `plants.0` or `plants[0]`.
- A part with a space or a point in it stands in quotes.
- Capital letters do not matter, and the unit may be left out.
- Numbers are rounded, `true` and `false` become yes and no, times and days are written as people do. A time needs its zone, as in the example or with a `Z`. Of a list it shows how long it is, or the entries if they are up to five words or numbers.

If a path leads nowhere, the page names it in the place of the value. If none is found, the message about the plugin lists what there is.

## What you can set

- **Address of the JSON**, such as `http://192.168.1.10:1880/panel`. It has to answer a plain question (GET) with JSON of at most 1 MiB.
- **If it is a device at home with a certificate of its own,** such as a NAS: enter `https://` and its number, such as `https://192.168.1.10/panel`. The page of the plugin then shows the fingerprint of the certificate. Compare it with the one that the device shows in its settings, and press the button to trust it. Until then your panel sends it nothing, not even the key.
- **Lines** one to six, see above.
- **Key**, if the address needs one. It is sent as you write it, so for many services it begins with `Bearer` and a space.
- **Header for the key:** `Authorization`, unless the service names another, such as `X-Api-Key`.

## With Node-RED

Put three nodes in a row: **http in** with the method GET and the address `/panel`, **function**, and **http response**. In the function write what the panel should get:

```js
msg.payload = { power: global.get("power"), door: global.get("door") };
return msg;
```

The address is then `http://`, the address of the computer with Node-RED, and `:1880/panel`.

## Not tried yet

The plugin was tried with the public service Open-Meteo and with made-up answers, not with a real Node-RED. The greenhouse and all other values in `samples/` are made up.

## Licence

MIT, see [LICENSE](LICENSE).
