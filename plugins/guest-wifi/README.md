# Guest Wi-Fi

A QR code with which guests join your Wi-Fi, with its name large beside it. Or a code for any text or link. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The name of a Wi-Fi in large letters, and a large QR code beside it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Guest Wi-Fi under **More plugins** and press **Install**.

## Who can read it

**Everybody who sees the panel can read the code, and with it the password.** That holds for a photo of the room and for a look through the window too. So take the guest network of your router, not the one with your own devices, and change its password now and then.

The password itself does not stand on the page in letters.

## What it asks

It asks nobody. The code is drawn on your panel, and the password does not leave it.

## What you can set

- **What the code holds:** a Wi-Fi, or a text or a link.
- **Name of the Wi-Fi:** exactly as your router has it, with large and small letters.
- **Password of the Wi-Fi:** leave it empty for a network without one. The code is made for WPA, WPA2 and WPA3, and not for the old WEP.
- **Text or link:** such as `https://example.org/menu`. Up to 800 letters, fewer on a small panel: a camera could not read more. Umlauts and other letters count as two or more.

You can add it several times, for example once for the Wi-Fi and once for a link.

## How it was tried

A decoder has read more than 200 codes of this plugin with names and passwords of all lengths, also with umlauts, `;` and `\`, and the finished pictures from 128x80 to 1872x1404. It has not been tried with a phone in front of a real panel.

## Licence

MIT, see [LICENSE](LICENSE). The code is drawn by the standard ISO/IEC 18004. QR Code is a registered trademark of DENSO WAVE INCORPORATED.
