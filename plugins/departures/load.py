# Finds the stop by its name, and then asks what departs there.
from datetime import datetime, timezone

STOPS = "https://api.entur.io/geocoder/v1/autocomplete"
JOURNEYS = "https://api.entur.io/journey-planner/v3/graphql"
# Entur wants each program that asks it to say its name.
HEADERS = {"ET-Client-Name": "eink-departures"}

QUERY = """
query ($stop: String!) {
  stopPlace(id: $stop) {
    name
    estimatedCalls(numberOfDepartures: 40) {
      expectedDepartureTime
      cancellation
      destinationDisplay { frontText }
      quay { publicCode }
      serviceJourney { line { publicCode } }
    }
  }
}
"""


def load(ctx):
    search = {"text": ctx["settings"]["stop"], "layers": "venue", "size": 10}
    places = answer_of(fetch(STOPS, params=search, headers=HEADERS))["features"]
    # Some places are whole towns, which have no departures of their own.
    ids = [place["properties"]["id"] for place in places]
    stops = [its for its in ids if its.startswith("NSR:StopPlace:")]
    if not stops:
        raise ValueError("no stop has this name")

    question = {"query": QUERY, "variables": {"stop": stops[0]}}
    stop = answer_of(fetch(JOURNEYS, json=question, headers=HEADERS))["data"]["stopPlace"]
    return {"stop": stop["name"], "departures": [departure(call) for call in stop["estimatedCalls"]]}


def answer_of(answer):
    if not answer.ok:
        raise ValueError(f"Entur answered {answer.status}")
    return answer.json()


def departure(call):
    # In UTC like `now`, so that the page can compare them.
    time = datetime.fromisoformat(call["expectedDepartureTime"]).astimezone(timezone.utc)
    return {
        "time": time.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "line": call["serviceJourney"]["line"]["publicCode"],
        "to": call["destinationDisplay"]["frontText"],
        "platform": call["quay"]["publicCode"] or None,
        "cancelled": call["cancellation"],
    }
