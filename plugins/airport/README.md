# Airport board

The next departures or arrivals of an airport as a board: time, flight, city, gate or baggage belt, and what is delayed or cancelled. A plugin for [Inkberry](https://github.com/v-murygin/inkberry).

![The next flight from Oslo with its time in large letters, and four later flights below it, one of them cancelled](picture.png)

## Install

On your phone, open **Plugins** on the pages of your panel, find Airport board under **More plugins** and press **Install**.

Without any setting it shows the departures of Oslo. For another airport, choose the service:

| Service | Airports | Asked | What it costs |
|---|---|---|---|
| Avinor | the 43 of Avinor in Norway, and some others there | every 10 minutes | nothing, and it needs no key |
| AeroDataBox | worldwide | every 4 hours | nothing: the plan **Basic** has 400 units a month, and the plugin uses up to 372 |
| AeroDataBox, plan Pro | worldwide | every 20 minutes | 8 dollars a month for 5,000 units, and the plugin uses up to 4,464 |
| FlightAware | worldwide | every 45 minutes | nothing up to 5 dollars a month, and the plugin uses up to 4.96. Beyond that, half a cent for each question |

These are the prices of the end of 2026. Every change of a setting asks once more, so do not change them often with a free key. Add the plugin for two airports, or for departures and arrivals, and it uses twice as much: the free part of a month is then over after half of it.

**Which one?** In Norway, Avinor: it has gates and delays at once. Elsewhere AeroDataBox with a free key is right for the plan of the day, with delays as they were up to 4 hours ago. FlightAware is fresher, but one question brings only 15 flights: good for a small airport, while at a very large one they are gone before the next question.

**The key of AeroDataBox:** open [AeroDataBox at RapidAPI](https://rapidapi.com/aedbx-aedbx/api/aerodatabox), make an account, choose **Subscribe to Test** and the plan **Basic**. The key is the one that the page shows as `X-RapidAPI-Key`.

**The key of FlightAware:** make an account for [AeroAPI](https://www.flightaware.com/commercial/aeroapi/) with the plan **Personal**, and there a key. You can set a limit for what it may cost there.

## What it asks

Only the service that you choose, and it learns the airport, your key and the internet address of your home:

- `asrv.avinor.no`: the flights every 10 minutes, and the names of the airports once a day.
- `aerodatabox.p.rapidapi.com`
- `aeroapi.flightaware.com`

## What you can set

- **Code of the airport:** the three letters that stand on tickets, such as `OSL` or `FRA`. AeroDataBox and FlightAware also take the four letters of pilots, such as `EDDF`.
- **What it shows:** departures or arrivals.
- **Service** and its **key**, see above. Each service has a field of its own, so a key goes to no other one.

The next flight that is not cancelled stands on top. Further flights are behind the buttons **Later** and **Earlier**. All times are in the time zone of your panel, not in that of the airport. A time that differs by less than 5 minutes from the plan is shown as planned.

## Not tried yet

Avinor was tried. AeroDataBox and FlightAware were written from their documentation and tried with made-up answers, without a real key. In the picture, the flights are real ones of Oslo, but the cancelled one was not.

## Licence

MIT, see [LICENSE](LICENSE). The flights belong to the service that the page names: "Flydata fra Avinor" ([avinor.no](https://www.avinor.no/)), [AeroDataBox](https://aerodatabox.com/) or [FlightAware](https://www.flightaware.com/). None of them has anything to do with this plugin.
