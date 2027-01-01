# Films

Films that are new in cinemas in your country, that come soon or that are popular now, with their posters. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![Four film posters side by side, with title and date below each](picture.png)

It has two views, and a button changes between them: four posters, and one film in large with its date, its rating and its story. Every three hours that is another film of the first twelve.

## Install

On your phone, open **Plugins** on the pages of your panel, find Films under **More plugins** and press **Install**.

It needs a key from TMDB, The Movie Database. It is free for use at home:

1. Make an account on [themoviedb.org](https://www.themoviedb.org/signup).
2. In the settings of the account, open **API** and ask for a key for developers. TMDB wants to know what it is for: a display at home.
3. Copy the **API Key** or the **API Read Access Token** into the settings of the plugin. Both work.

Until there is a key, the plugin does not appear on the panel.

## What it asks

- `api.themoviedb.org`: the list of films, every 3 hours. TMDB learns your key, the language and the country of your panel, and the internet address of your home.
- `image.tmdb.org`: four or five posters each time.

## What you can set

- **API key from themoviedb.org**
- **Which films:** in cinemas, coming soon, or popular now. What is in cinemas follows the country that is set for the panel; without one TMDB decides.

Titles, stories and posters come in the language of the panel, if somebody has entered them at TMDB. A rating appears from 20 votes on.

It was tried with made-up answers in the form of TMDB's documentation and with real posters, but not yet with a real key.

## Licence

The plugin is MIT, see [LICENSE](LICENSE).

This product uses the TMDB API but is not endorsed or certified by TMDB. The data and posters belong to TMDB and to the owners of the films. TMDB allows [its use](https://www.themoviedb.org/api-terms-of-use) without payment only if it is not commercial: for a display in a shop or a cinema, ask them first.

The samples in this folder are not from TMDB. They show old films in place of new ones, with posters from Wikimedia Commons that are in the public domain: [The Thief of Bagdad](https://commons.wikimedia.org/wiki/File:The_Thief_of_Bagdad_(1924)_-_film_poster.jpg), [Safety Last!](https://commons.wikimedia.org/wiki/File:Safety_last_poster.jpg), [The Phantom of the Opera](https://commons.wikimedia.org/wiki/File:Phantom_of_the_opera_1925_poster.jpg) and [The Kid](https://commons.wikimedia.org/wiki/File:The_Kid_(1921)_poster.jpg), all made smaller and cropped. The stories are ours, the ratings, the dates in 2027 and the two very long titles are made up.
