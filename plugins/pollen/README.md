# Pollen

What flies in your town today and on the next days. Your own allergies stand in large letters, or the strongest kinds if you choose none. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![High in large letters for birch with a scale of three steps, and below it birch, grasses and ragweed with their numbers](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Pollen under **More plugins** and press **Install**.

## Where the data come from

| | Europe | The whole world | Over 65 countries |
|---|---|---|---|
| Service | [Open-Meteo](https://open-meteo.com/en/docs/air-quality-api) | [Atmospore](https://atmospore.com/) | [Google](https://developers.google.com/maps/documentation/pollen/overview) |
| Key | none | free, without a payment card | asks for a payment card, free up to 5,000 requests a month |
| Kinds | alder, birch, olive, grasses, mugwort, ragweed | 19 of trees, grasses, 5 of weeds, mould | 14 of trees, grasses, mugwort, ragweed, but [not all in each country](https://developers.google.com/maps/documentation/pollen/coverage) |
| Days | 4 | 7 | 5 |
| Number of a day | grains in its highest hour, and the page says when that is | grains, its mean | an index from 0 to 5, no grains |
| Levels | low, moderate, high | low, moderate, high, very high | very low, low, moderate, high, very high |

With Google, the USA have the most kinds. Some countries, such as Brazil, Mexico and New Zealand, have only grasses.

### A key for Atmospore

It is free, but without it this source does not work.

1. Open [atmospore.com/plans](https://atmospore.com/plans), choose the free plan and make an account. It wants no payment card.
2. Create a key in your account, copy it and enter it on the phone.

### A key for Google

Google wants a billing account with a payment card. Up to 5,000 requests a month are free, and 1,000 more cost 10 dollars. One panel asks about 125 times a month.

1. Open the [Pollen API](https://console.cloud.google.com/apis/library/pollen.googleapis.com) in the Google Cloud console. Create a project with a billing account if you have none, and press **Enable**.
2. Under **Google Maps Platform > Keys & Credentials**, press **Create credentials > API key**.
3. In **Select API restrictions**, leave only **Pollen API** selected, so that the key is good for nothing else. Press **Create**.
4. Copy the key and enter it on the phone.

To be sure that it never costs anything, lower the daily limit of the Pollen API under **Google Maps Platform > Quotas**.

## What it asks

- `geocoding-api.open-meteo.com`, the search of Open-Meteo: where the town lies, if you type one yourself. It learns the town and the language of your panel. For the town that the phone proposes nobody is asked.
- `air-quality-api.open-meteo.com`, only for Europe. It learns where the town lies.
- `pollenapi.com`, the address of Atmospore, only if you choose it. It learns where the town lies and your key for Atmospore.
- `pollen.googleapis.com`, only if you choose Google. It learns where the town lies and your key for Google.

Each key goes only to its own service. They are asked every 6 hours and learn the internet address of your home. That is 4 of the 100 requests a day that the free key of Atmospore allows. Open-Meteo is free for use that is not commercial.

## What you can set

- **Where the data come from.** Atmospore and Google then ask for their key.
- **Town:** the phone proposes the one of your panel. You can type another, such as `Berlin`. If there are several with this name, add the region or the country after a comma, as in `Portland, Oregon`.
- **My allergies:** up to three kinds. Each service has a list of its own, with what it knows. That of Google also has all trees and all weeds together. Without any, the strongest kinds of the day stand there.
- **Show mould too:** the spores of all moulds together, only with Atmospore. Single moulds, such as Alternaria, are in its list of allergies.
- **Show the page also when nothing flies.** Switch it off, and the plugin rests as long as none of your kinds is expected on any day of the forecast.

You can add it several times, such as one for each person. A button goes from today to the next days, another one asks anew.

## What it shows

- **Today:** the level of the worst of your kinds in one word, and each of them with its number: grains in a cubic metre of air, or the index of Google.
- **The next days:** a bar for each kind and day. Your kinds come first, then the strongest others.
- **Levels in Europe** follow the [European Environment Agency](https://climate-adapt.eea.europa.eu/en/observatory/publications-data/analysis-data/cams-ground-level-pollen-forecast): grasses and ragweed are moderate from 3 and high from 50, the others moderate from 10 and high from 100. Those of Atmospore and Google are their own. So the same number can have another word there.
- **A kind that the service does not know for your town** says so, and so does a town outside Europe with Open-Meteo.
- **Grasses** of Atmospore stand together; only Bermuda grass can also be chosen alone. In Japan, its cypress stands for Japanese cedar and cypress.
- **All trees or all weeds** of Google stand among the others only if they are higher than each single kind.
- **Late in the day** the forecast of Google can begin with tomorrow. The page then shows that day, with its date.
- **After a day without an answer** of Atmospore or Google, the page shows its data no more, because their terms allow to keep a forecast for 24 hours.

All values are calculated for an area of some kilometres and not measured in your street. They are no medical advice.

## Not tried yet

There was no key for Atmospore, so its answers were never seen: that part is written from its [documentation](https://atmospore.com/api-docs) and tried with made-up answers in the same shape. With a wrong key it says `Atmospore answered 403: Invalid API key`.

Google was asked for 13 cities with a real key, and for two of them, Nairobi and Reykjavik, it has no data. It was written in winter, when little flies, so Open-Meteo has answered only with zeros so far, and Google with an index up to 2.

The sample `winter` is a real answer of Open-Meteo of 1 January 2027. All others have made-up values. Those of Google must stay so, because its terms do not allow to pass its forecasts on.

## Licence

MIT, see [LICENSE](LICENSE).

- The values for Europe are from [Open-Meteo.com](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), made from the forecasts of the Copernicus Atmosphere Monitoring Service (CAMS ENSEMBLE). Each is the highest hour of a day, rounded.
- The values for the whole world belong to [Atmospore](https://atmospore.com/), whose [terms](https://atmospore.com/terms-of-service) hold for your key.
- The values for over 65 countries belong to Google. By using them you accept the [additional terms of Google Maps](https://maps.google.com/help/terms_maps/) and the [privacy policy of Google](https://policies.google.com/privacy), and the [terms of the Google Maps Platform](https://cloud.google.com/maps-platform/terms) hold for your key.
- The towns are from Open-Meteo.com and [GeoNames](https://www.geonames.org/) under CC BY 4.0.
