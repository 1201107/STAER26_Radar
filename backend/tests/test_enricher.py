import requests

from services import Enricher

PLANE = {"hex": "AB8C19", "flight": "DAL109 "}
AIRPORT = {"iata_code": "LIS", "name": "Lisbon"}


def answer(endpoint, params=None):
    assert endpoint == "/aircraft/ab8c19"
    assert params == {"callsign": "DAL109"}
    return {"response": {
        "aircraft": {"registered_owner_country_name": "United States"},
        "flightroute": {"airline": {"name": "Delta"}, "origin": AIRPORT,
                        "destination": None},
    }}


def test_details_arrive_after_a_lookup():
    enricher = Enricher()
    enricher.api.fetch = answer
    assert enricher.annotate([PLANE])[0]["looked_up"] is False
    enricher.step()
    plane = enricher.annotate([PLANE])[0]
    assert (plane["airline"], plane["country"]) == ("Delta", "United States")
    assert plane["origin"] == {"code": "LIS", "name": "Lisbon"}
    assert plane["destination"] is None
    assert not enricher.wanted


def test_rate_limit_pauses_lookups():
    calls = []

    def limited(endpoint, params=None):
        calls.append(endpoint)
        response = requests.Response()
        response.status_code = 429
        raise requests.HTTPError(response=response)

    enricher = Enricher()
    enricher.api.fetch = limited
    enricher.annotate([PLANE])
    enricher.step()
    enricher.step()
    assert len(calls) == 1
