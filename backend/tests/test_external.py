from fastapi.testclient import TestClient

from main import app
from services import (
    Enricher,    AircraftHistory, ExternalADSB, external_adsb, merge_aircraft,
    read_center
)

VIEW = {"lat": 41, "lon": -8}


def plane(hex_code="ab8c19", **fields):
    return {"hex": hex_code, "flight": None, "lat": 41.0, "lon": -8.0,
            "seen_pos": 1, **fields}


class Response:
    def __init__(self, status=200, headers=None):
        self.status_code, self.headers = status, headers or {}

    def raise_for_status(self):
        pass

    def json(self):
        return {"ac": [{"hex": "AB8C19", "flight": "DAL109 ", "lat": 41.0,
                        "lon": -8.0, "alt_baro": "ground"}]}


def fake_get(monkeypatch, response):
    calls = []
    monkeypatch.setattr(
        external_adsb.requests, "get",
        lambda url, **kwargs: calls.append(url) or response)
    return calls


def test_duplicates_are_merged():
    result = merge_aircraft(
        [plane(altitude=1000)], [plane("AB8C19", flight="DAL109")])
    assert len(result) == 1
    assert result[0]["source"] == "both"
    assert result[0]["flight"] == "DAL109"
    assert result[0]["altitude"] == 1000


def test_most_recent_position_wins():
    result = merge_aircraft(
        [plane(lat=1.0, seen_pos=30)], [plane(lat=2.0, seen_pos=1)])
    assert result[0]["lat"] == 2.0


def test_read_center():
    assert read_center(VIEW) == (41, -8)
    assert read_center({"lat": 41, "lon": 352}) == (41, -8)
    assert read_center({"lat": "x"}) is None


def test_region_is_cached(monkeypatch):
    calls = fake_get(monkeypatch, Response())
    external = ExternalADSB()
    external.get_region(41, -8)
    _, aircraft = external.get_region(41.5, -8)
    assert len(calls) == 1
    assert calls[0].endswith("/250")
    assert aircraft[0]["altitude"] == 0


def test_rate_limit_is_respected(monkeypatch):
    calls = fake_get(monkeypatch, Response(429, {"Retry-After": "100"}))
    external = ExternalADSB()
    external.get_region(41, -8)
    external.last_request = 0
    assert external.get_region(10, 10)[1] == []
    assert len(calls) == 1


def test_status_and_growing_wait(monkeypatch):
    fake_get(monkeypatch, Response(429))
    external = ExternalADSB(interval=40)
    external.get_region(41, -8)
    status = external.status()
    assert status["requests"] == 1
    assert status["error"] == "adsb.lol request limit reached"
    assert 590 < status["retry_in"] <= 600
    external.blocked_until = external.last_request = 0
    external.get_region(41, -8)
    assert 1190 < external.status()["retry_in"] <= 1200
    fake_get(monkeypatch, Response())
    external.blocked_until = external.last_request = 0
    external.get_region(41, -8)
    assert external.status()["retry_in"] is None
    assert external.limited == 0


def test_history_does_not_go_back():
    history = AircraftHistory()
    history.update([plane(seen_pos=0)])
    history.update([plane(lat=40.0, seen_pos=20)])
    assert len(history.get_history("ab8c19")) == 1


def test_websocket_uses_adsblol_only_with_a_pin(monkeypatch):
    calls = fake_get(monkeypatch, Response())

    class Local:
        updates = 0

        def get_snapshot(self):
            # a new timestamp each time, so that messages keep coming
            self.updates += 1
            return {"aircraft": [plane("aaaaaa")],
                    "last_updated": self.updates, "last_error": None}

    app.state.dump_data = Local()
    app.state.history = AircraftHistory()
    app.state.external = ExternalADSB()
    app.state.enricher = Enricher()

    def wait_for(socket, amount):
        for _ in range(20):
            aircraft = socket.receive_json()["aircraft"]
            if len(aircraft) == amount:
                return aircraft
        raise AssertionError(f"never got {amount} aircraft")

    with TestClient(app).websocket_connect("/api/ws/aircraft") as socket:
        wait_for(socket, 1)
        socket.send_text("not json")
        assert len(socket.receive_json()["aircraft"]) == 1
        assert calls == []
        socket.send_json({"type": "pin", **VIEW})
        aircraft = wait_for(socket, 2)
        assert {a["source"] for a in aircraft} == {"local", "adsblol"}
        socket.send_json({"type": "pin", "lat": None, "lon": None})
        wait_for(socket, 1)



def test_aircraft_survive_map_moves_and_failures(monkeypatch):
    fake_get(monkeypatch, Response())
    external = ExternalADSB()
    external.get_region(41, -8)
    # moved right away: no new request is allowed yet
    assert len(external.get_region(42, -7)[1]) == 1
    fake_get(monkeypatch, Response(429, {"Retry-After": "100"}))
    external.last_request, external.cache = 0, []
    assert len(external.get_region(41, -8)[1]) == 1


def test_aircraft_expire(monkeypatch):
    fake_get(monkeypatch, Response())
    external = ExternalADSB()
    external.get_region(41, -8)
    received, data = external.planes["ab8c19"]
    external.planes["ab8c19"] = (received - external.keep - 1, data)
    assert external.get_region(41, -8)[1] == []


def test_fresh_local_position_does_not_jump():
    result = merge_aircraft(
        [plane(lat=1.0, seen_pos=5)], [plane(lat=2.0, seen_pos=1)])
    assert result[0]["lat"] == 1.0
