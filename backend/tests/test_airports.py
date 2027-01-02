import pytest
from fastapi.testclient import TestClient

from main import app
from services import Airports, airports as module

CSV = {
    "airports": "ident,type,name,latitude_deg,longitude_deg,elevation_ft,iso_country,municipality,icao_code,iata_code,home_link\n"
                "LPPT,large_airport,Lisbon,38.78,-9.13,374,PT,Lisbon,LPPT,LIS,\n"
                "LPPR,large_airport,Porto,41.25,-8.68,228,PT,Porto,LPPR,OPO,\n"
                "XXXX,heliport,Pad,0,0,0,PT,,,,\n",
    "runways": "airport_ident,length_ft,width_ft,surface,lighted,closed," + ",".join(
        f"{s}_{f}" for s in ("le", "he") for f in (
            "ident", "latitude_deg", "longitude_deg", "elevation_ft",
            "heading_degT", "displaced_threshold_ft"))
        + "\nLPPR,11417,148,ASP,1,0,17,,,,,,35,,,,,\n"
        + "LPPT,12500,148,ASP,1,0,02,38.76,-9.14,331,22,290,20,38.79,-9.12,347,202,\n",
    "airport-frequencies": "airport_ident,type,description,frequency_mhz\nLPPT,TWR,Tower,118.1\n",
    "navaids": "ident,name,type,frequency_khz,associated_airport\nLIS,Lisboa,VOR-DME,114800,LPPT\n",
}


class Response:
    def __init__(self, text="", data=None):
        self.text, self.content, self.data = text, text.encode(), data

    def raise_for_status(self):
        pass

    def json(self):
        return self.data


@pytest.fixture
def airports(tmp_path, monkeypatch):
    calls = []

    def get(url, **kwargs):
        calls.append(url)
        if url.endswith(".csv"):
            return Response(CSV[url.rsplit("/", 1)[1][:-4]])
        if url.endswith("metar"):
            return Response("[...]", [{"icaoId": "LPPT", "wdir": 20}])
        return Response("")

    monkeypatch.setattr(module.requests, "get", get)
    store = Airports(tmp_path)
    store.calls = calls
    return store


def test_lookup_by_icao_or_iata(airports):
    found = airports.get("lis")
    assert found == airports.get("LPPT")
    assert found["runways"][0]["ends"][0]["heading"] == 22
    assert found["runways"][0]["ends"][1]["displaced"] is None
    assert found["frequencies"][0]["mhz"] == 118.1
    assert found["navaids"][0]["ident"] == "LIS"
    assert airports.get("XXXX") is None          # heliports are left out
    assert len(airports.calls) == 4              # each file only once


def test_nearest_alternatives(airports):
    other = airports.get("LPPT")["alternatives"]
    assert [a["icao"] for a in other] == ["LPPR"]
    assert 270 < other[0]["distance"] < 290
    assert other[0]["runway"] == 11417


def test_weather_is_cached_and_may_be_missing(airports):
    first = airports.weather("lppt")
    assert first == {"metar": {"icaoId": "LPPT", "wdir": 20}, "taf": None}
    assert airports.weather("LPPT") == first
    assert len(airports.calls) == 2


def test_endpoints(airports):
    with TestClient(app) as client:
        app.state.airports = airports
        assert client.get("/api/airports/LIS").json()["icao"] == "LPPT"
        assert client.get("/api/airports/LIS/weather").json()["taf"] is None
        assert client.get("/api/airports/ZZZZ").status_code == 404
        assert client.get("/api/airports/a").status_code == 422
