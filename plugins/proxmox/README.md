# Proxmox

How many virtual machines and containers run on your Proxmox VE, which have stopped, whether a node is offline, and how full memory and storage are. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![12 of 14 machines are running, the two that have stopped, and bars for memory and storage](picture.png)

It needs an API token that may only read, and you have to trust the certificate of Proxmox once. Both are described below.

## Install

On your phone, open **Plugins** on the pages of your panel, find Proxmox under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, which is your Proxmox VE, every ten minutes. It gets the token that you enter, and with one request it reads the list of nodes, machines and storages. It changes nothing, and with the role below the token could not do so either.

## The token

Make a user of its own for the panel, which may only read. In the web interface of Proxmox:

1. **Datacenter**, **Permissions**, **Users**, **Add**: user name `inkberry`, realm **Proxmox VE authentication server**, and a long password that you need nowhere else.
2. **Datacenter**, **Permissions**, **Add**, **User Permission**: path `/`, user `inkberry@pve`, role **PVEAuditor**, and leave **Propagate** ticked. Take no other role: this one can read and nothing else.
3. **Datacenter**, **Permissions**, **API Tokens**, **Add**: user `inkberry@pve`, token ID `panel`, and take the tick away from **Privilege Separation**. The token then has the rights of this user, which are only to read. With the tick it would need a permission of its own.
4. Proxmox shows the secret only now. Enter it on the page of the plugin, together with the token ID `inkberry@pve!panel`.

Or in a shell on a node:

```sh
pveum user add inkberry@pve
pveum acl modify / --users inkberry@pve --roles PVEAuditor
pveum user token add inkberry@pve panel --privsep 0
```

If you no longer want the plugin, delete the user.

## The certificate

Proxmox makes the certificate for `https` itself, so nobody vouches for it. Your panel asks you once whether it is the right one:

1. Enter the address with `https://` in front and `:8006` at the end, and with the number of Proxmox at home: `https://192.168.1.20:8006`. A name for home such as `https://pve.local:8006` works too. With a name of the internet such a certificate is never accepted.
2. The page of the plugin on your phone then shows the fingerprint of the certificate. In Proxmox open your node, **System**, **Certificates**, and there `pveproxy-ssl.pem` or, if that is not in the list, `pve-ssl.pem`. Compare the two.
3. If they are the same, press the button to trust this device. If they differ, or you do not find it, do not press.

Until then your panel sends Proxmox nothing, not even the token. If the certificate changes later, the page asks again.

If your Proxmox already has a certificate from Let's Encrypt for a name of your own, enter that name: `https://pve.example.com:8006`. Then there is nothing to trust.

## What you can set

- **Address:** where you open the web interface. It begins with `https://` and ends with `:8006`, such as `https://192.168.1.20:8006`. In a cluster any node will do, and it answers for all of them. While that one is off, the panel keeps the last data.
- **Token ID:** user, realm and token together, such as `inkberry@pve!panel`.
- **Secret of the token:** the long one that Proxmox has shown once.

You can add it several times, for several clusters.

Templates are not counted. The bars begin with the node whose memory is fullest and the storage that is fullest. Memory is rounded to five percent, so that the panel does not draw again for every small change. Machines on a node that is offline count as stopped.

## Not tried yet

It was written from the documentation and the source code of Proxmox VE and tried with made-up answers, not with a real one. So trusting its certificate was not tried with a real one either.

## Licence

MIT, see [LICENSE](LICENSE). Proxmox is a trademark of Proxmox Server Solutions GmbH, which has nothing to do with this plugin.
