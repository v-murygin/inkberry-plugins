# Indoor air

Temperature, humidity, CO2 and fine dust from your own sensors by Shelly, ESPHome or Tasmota, and the advice to open the window when the air is bad. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![19 degrees in the bedroom with the advice to open the window, and the values of two more rooms below](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Indoor air under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the addresses that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the addresses that you type, which are your devices at home, every 10 minutes. They get the password if you enter one. It only reads and switches nothing.

## What you can set

- **What the devices are:**
  - **Shelly:** a device with a sensor in it or on its add-on, old or new, and the small Bluetooth sensors such as the BLU H&T that a newer Shelly hears. Each of these is a room of its own, with the name that it has in the Shelly, or with the end of its address, such as "Bluetooth 3C:2E".
  - **ESPHome:** a device with [`web_server`](https://esphome.io/components/web_server/) in its settings.
  - **Tasmota:** a device with a sensor that its own page shows.
- **Address** and **its room:** up to three devices of this kind. The address is where you open the page of the device, such as `http://192.168.1.40`. Give the device a fixed address in your router. The name of the room stands beside the large value. Without one, the page shows the name that the sensor has, or else the address.
- **Names of the sensors,** only for ESPHome: up to four, as they stand in its settings, for all devices together: `Temperature, Humidity, CO2`. Before ESPHome 2026.1 they are written like `living_room_temperature`. The plugin knows by the unit what a value is.
- **User name** and **password:** only if the devices have one. For Shelly and Tasmota the name is `admin`. All devices need the same.

You can add it several times, for devices of another kind or for more rooms.

The advice comes from 1000 ppm of CO2 or 65% humidity on. The room that needs fresh air most stands in large letters, otherwise the first one. CO2 is shown in steps of 50.

A sensor that runs on a battery and has its own Wi-Fi, such as the Shelly H&T, sleeps nearly all the time and does not answer. Shelly H&T Gen3 answers while it has power from a cable.

## Not tried yet

It was written from the documentation of Shelly, ESPHome and Tasmota and tried with made-up answers, not with a real device.

## Licence

MIT, see [LICENSE](LICENSE). Shelly, ESPHome and Tasmota belong to their makers, who have nothing to do with this plugin.
