# Photos from Immich

Photos from your own [Immich](https://immich.app/): an album, your favourites or all your photos, with date and place. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![A mountain lake, with the date and the place beside it](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Photos from Immich under **More plugins** and press **Install**. A page then asks for one tick: the plugin may ask the address that you enter, also in your home. Press **Install** there once more.

## What it asks

It asks only the address that you type, which is your Immich, once a day or every hour. It gets your API key. It takes the preview of a photo, not the original, and changes nothing in Immich.

## What you can set

- **Address:** where your Immich is, such as `http://192.168.1.20:2283`.
- **API key:** you make one in Immich: press your picture at the top right, then **Account Settings**, **API Keys**, **New API Key**. Give it only the permissions `album.read`, `asset.read` and `asset.view`. Immich shows the key only once.
- **Name of an album,** as it stands in Immich. Empty means no album.
- **Without an album:** your favourites, or all your photos. Archived ones are left out.
- **A new photo:** every hour or once a day. It is chosen at random. The button **Next photo** brings another one at once; in a small album it can be the same again.
- **Show date and place.** What Immich does not know is left out. Without them the photo has the whole panel.

You can add the plugin several times, each with an album of its own.

It needs Immich 1.135 or newer: an older one does not know how to choose from an album and would answer with any of your photos. The previews have to be JPEG, not WebP, in the image settings of the administration of Immich.

It was written from the documentation of Immich and has not been tried with a real one yet.

## Licence

MIT, see [LICENSE](LICENSE). The photos in this folder are in the public domain: [Moraine Lake](https://commons.wikimedia.org/wiki/File:Moraine_Lake_17092005.jpg) by Gorgo, and [Buddy](https://commons.wikimedia.org/wiki/File:Official_Portrait_of_Buddy_the_Dog_-_DPLA_-_8bb24feae78ce1f060addb5682fc48e6.jpg) by the White House Photograph Office. The places beside them are made up.
