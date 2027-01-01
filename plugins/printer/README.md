# 3D printer

How far your 3D printer with Klipper is, when the print is ready, and how hot nozzle and bed are. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![62% done, ready at 21:10, nozzle 215°, bed 60°, a bar and the name of the file](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find 3D printer under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, every five minutes. There it talks to Moonraker, the part of Klipper from which Mainsail and Fluidd get their numbers too. It only reads: it cannot start, stop or change anything.

## What you can set

- **Address:** where you open Mainsail or Fluidd, such as `http://192.168.1.20`, or Moonraker itself, such as `http://192.168.1.20:7125`.
- **API key:** only if the phone says that Moonraker wants one. Moonraker lets in the devices that stand under `trusted_clients` in `moonraker.conf`. Either add the address of your panel there, or enter the key: on a device that may come in, open `/access/api_key` at the address of Moonraker, and it stands there after `result`.

You can add it several times, one for each printer.

The time when it is ready comes from what the slicer expected and from how long the print has taken so far, so it gets better on the way. It is rounded up to five minutes. Without an estimate of the slicer it appears after 2% of the print. The layers stand there only if the slicer tells Klipper about them. Temperatures are always in °C, as in Klipper.

While nothing is printed, the page says what became of the last print, and whether nozzle or bed still have 50° or more. If the address does not answer, it says that the printer is off.

Printers with OctoPrint, PrusaLink or Bambu's own program do not work with it.

## Not tried yet

It was written from the documentation of Moonraker and tried with made-up answers, not with a real printer.

## Licence

MIT, see [LICENSE](LICENSE). Klipper and Moonraker belong to their makers, who have nothing to do with this plugin.
