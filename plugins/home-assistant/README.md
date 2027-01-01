# Home Assistant

The states of up to eight devices or sensors from your own Home Assistant. A plugin for [Inkberry](https://github.com/v-murygin/inkberry), and an example with a secret and several requests at once.

![Six rows: the living room, humidity, the front door, a coffee machine, the time when the washing machine is ready, and the garden, each with its state](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Home Assistant under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, which is your Home Assistant, every 5 minutes. It gets your access token.

## What you can set

- **Address:** where your Home Assistant is, such as `http://homeassistant.local:8123`.
- **Access token:** a long-lived access token. You make one in Home Assistant: open your profile with your name at the bottom of the menu, then **Security**, **Long-lived access tokens**. It is shown only once. Whoever has it can do with your Home Assistant all that you can, so make one for Inkberry alone.
- **Entities:** their names with commas between them, such as `sensor.living_room, lock.front_door`. Home Assistant lists them under **Settings, Devices & services, Entities**.

States that many devices have, such as open, locked or cleaning, appear in the language of your panel, and times in its clock. Others stay as Home Assistant has them. The names of the devices are those that you gave them there. A state that is unknown or unavailable shows as "–".

## Licence

MIT, see [LICENSE](LICENSE).
