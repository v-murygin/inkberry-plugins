# Computer

How full the disks and the memory of a computer or server of yours are, how busy its processor is and how warm it gets. If something runs out, that is the large sign. It asks [Glances](https://glances.readthedocs.io/), a free program that runs there. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![93%, the disk backup is nearly full, and below bars for two disks, the memory and the processor, and the temperature](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Computer under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

The computer needs Glances 3, 4 or 5, with its web server:

- Glances 5: `glances -s --bind 0.0.0.0`
- Glances 3 and 4: `glances -w`

Everybody in your network can then read it. Started with `--password`, Glances 3 and 4 ask for one; for Glances 5 make it with `glances --set-password` and put it into `glances.conf`. How to start Glances with the computer stands in its documentation.

## What it asks

It asks only the address that you type, every 10 minutes: the name of the computer, and how long it has been running, its memory, load, disks and temperatures. It does not ask for programs or users. It gets the password that you enter.

## What you can set

- **Address:** the one of the computer with the port of Glances, such as `http://192.168.1.10:61208`.
- **Password:** only if you gave Glances one. The name of the user has to be `glances`, as it is if you do not change it. Take a password of a-z, A-Z and digits: Glances 4 refuses others.

You can add it several times, each with a computer of its own.

## What it shows

- **Disks:** the two that are fullest, by the last part of their path: `/mnt/backup` is "backup". If Glances runs in a container, it sees only the disks that you gave to the container.
- **Processor:** the mean of the last 15 minutes. On Windows it is the moment.
- **Temperature:** the hottest part that Glances knows. Many computers and all virtual ones have none.

Memory, processor and temperature go in steps of five, rounded down, so that the panel does not draw again for every small change: 47% is shown as 45%.

From 90% on, a row is marked and becomes the large sign. For the temperature it is the limit that the maker of the part names, or 85 °C. If the computer does not answer, the last picture stays, and your phone names the problem.

## Not tried yet

It was tried with Glances 3.4, 4.3 and 5.0 in containers, with a password in the last two, but not yet with a real temperature. The numbers in the pictures are made up.

## Licence

MIT, see [LICENSE](LICENSE). Glances belongs to its makers, who have nothing to do with this plugin.
