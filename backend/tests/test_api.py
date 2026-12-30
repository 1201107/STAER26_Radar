import requests
from fastapi.testclient import TestClient

from main import app
from services import AircraftHistory, ADSBdb

PLANE = {"hex": "ab8c19", "lat": 41.0, "lon": -8.0}


def test_history_forgets_old_aircraft():
    history = AircraftHistory(ttl_seconds=600)
    history.update([PLANE])
    history.last_seen["ab8c19"] -= 601
    history.update([])
    assert history.get_all_history() == {}


def test_adsbdb_answers_are_cached():
    adsb, calls = ADSBdb(), []
    adsb.api_lookup.fetch = lambda endpoint: calls.append(endpoint) or {"ok": 1}
    adsb.get_aircraft("ab8c19")
    adsb.get_aircraft("ab8c19")
    assert len(calls) == 1


def test_invalid_hex_is_rejected():
    app.state.adsb = ADSBdb()
    assert TestClient(app).get("/api/aircraft/xyz/details").status_code == 422


def test_upstream_failure_returns_502():
    def fail(endpoint):
        raise requests.ConnectionError()

    app.state.adsb = ADSBdb()
    app.state.adsb.api_lookup.fetch = fail
    assert TestClient(app).get("/api/aircraft/ab8c19/details").status_code == 502


def test_health_check_can_skip_the_cache():
    adsb, calls = ADSBdb(), []
    adsb.api_lookup.fetch = lambda endpoint: calls.append(endpoint) or {"ok": 1}
    adsb.get_aircraft("ab8c19")
    adsb.get_aircraft("ab8c19", use_cache=False)
    assert len(calls) == 2
