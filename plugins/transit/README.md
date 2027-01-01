# Public transport

The next trains, buses, trams and ferries from a stop, in all countries whose timetables [Transitous](https://transitous.org/) has. Real times come from there too, and for Norway, London, Vienna, Hong Kong and Denver, and for Stockholm if you want, from the services of these places. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The next departure in large letters with the two after it, and four more lines with their times](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Public transport under **More plugins** and press **Install**.

## What it asks

- `api.transitous.org`, a free service by volunteers: the town and the stop that fit what you type, and its next departures, every 10 minutes. It learns the names of both, the language of your panel and the internet address of your home.
- One more service, only if the stop is in its area. It learns which stop it is and the internet address of your home:

| Where | What | Sites |
|---|---|---|
| Norway | all public transport, instead of Transitous | `api.entur.io` |
| London | Underground, DLR, trams and buses | `api.tfl.gov.uk` |
| Stockholm, only if you tick the box for it | all of SL: metro, commuter trains, trams, buses and boats | `journeyplanner.integration.sl.se`, `transport.integration.sl.se` |
| Vienna | all of Wiener Linien: metro, trams and buses | `www.wienerlinien.at` |
| Hong Kong | the MTR metro and the buses of KMB | `rt.data.gov.hk`, `data.etabus.gov.hk` |
| Denver | all of RTD: trains and buses | `www.rtd-denver.com`, which sends on to `open-data.rtd-denver.com` |

If this service does not answer, the page shows what Transitous has.

Elsewhere it depends on what Transitous gets. It has real times for Germany, Switzerland, the Netherlands, Paris, Budapest, Kraków, Boston, Los Angeles and San Francisco, among others, and only the timetable for the New York subway, Chicago, Toronto, Barcelona, Milan, Warsaw, Brussels and Great Britain outside London.

The times are those that are expected, where the company gives them, and otherwise those of the timetable. A departure that is cancelled is struck through. The platform stands beside the next departure and, if only one or two lines are shown, beside those after it on a lying panel. The panel shows times and not minutes, because it is drawn anew only every 10 minutes. They are in the time zone of your panel.

## What you can set

- **Stop and town:** such as `Alexanderplatz, Berlin`, `Oxford Circus, London` or `Oslo S`. The panel shows the stop that was found. It is always in the town that you type, or just beside it. If there is no stop of this name, the page says so. Then write the name as it stands on the timetable there. That can mean other letters, `Σύνταγμα, Αθήνα` and not `Syntagma, Athens`, or a shorter name, `Sol, Madrid` and not `Puerta del Sol, Madrid`. Korean names are found too, but the panel has no letters for them. `London Waterloo` is the railway station, for which there is only the timetable, and `Waterloo, London` the one of the Underground and the buses. For some stops, such as those in Istanbul, Transitous has no times although plenty departs there. Then the page says that no departures are known.
- **Only these lines or directions:** nothing for all, or some with commas between them. `U5` is a line, `Pankow` a direction, and `U5 Hönow` a line in one direction. At a large station this finds only what leaves among the next 250 departures.
- **Real times in Stockholm:** tick this only if you have an account at [trafiklab.se](https://www.trafiklab.se/). It is free, and [the licence of SL](https://www.trafiklab.se/api/other-apis/sl/licence/) asks for it, although the service wants no key. Without the tick there is only the timetable.

You can add it several times, each with a stop of its own. One button changes between the next departure and the list of lines, another one fetches the departures anew.

## Licence

MIT, see [LICENSE](LICENSE). The timetables come through [Transitous](https://transitous.org/) from [many sources](https://transitous.org/sources/), each with a licence of its own. The places are from [OpenStreetMap](https://www.openstreetmap.org/copyright). Transitous is not for commercial use, and lives on [donations](https://transitous.org/donate/).

The real times of the other services:

- **Norway:** [Entur](https://www.entur.org/), under the [Norwegian Licence for Open Government Data](https://data.norge.no/nlod/en/2.0) (NLOD).
- **London:** Powered by TfL Open Data. Contains OS data © Crown copyright and database rights 2016 and Geomni UK Map data © and database rights 2019. [Terms](https://tfl.gov.uk/corporate/terms-and-conditions/transport-data-service).
- **Stockholm:** based on information retrieved from [Trafiklab.se](https://www.trafiklab.se/). [Terms](https://www.trafiklab.se/api/other-apis/sl/licence/).
- **Vienna:** [Wiener Linien](https://www.wienerlinien.at/open-data), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Hong Kong:** MTR Corporation and The Kowloon Motor Bus Company, through [DATA.GOV.HK](https://data.gov.hk/en/terms-and-conditions). The rights in the data are theirs and those of the Government of Hong Kong.
- **Denver:** [Regional Transportation District](https://www.rtd-denver.com/open-records/open-spatial-information/real-time-feeds), which neither made nor endorses this plugin. [Terms](https://www.rtd-denver.com/open-records/open-spatial-information/gtfs-realtime-license-agreement).
