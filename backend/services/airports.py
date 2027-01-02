"""Airport data from OurAirports and weather from the Aviation Weather Center."""
import csv
import math
import os
import threading
import time
from pathlib import Path

import requests

DATA_URL = "https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/"
WEATHER_URL = "https://aviationweather.gov/api/data/"
HEADERS = {"User-Agent": "STAER26-Radar/1.0"}
FILES = ("airports", "runways", "airport-frequencies", "navaids")
AIRPORT_TYPES = {"large_airport", "medium_airport", "small_airport"}
MAX_AGE = 30 * 24 * 3600     # download the data again after 30 days
WEATHER_SECONDS = 300


def number(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def distance_km(a, b):
    lat1, lon1, lat2, lon2 = map(math.radians, (*a, *b))
    h = (math.sin((lat2 - lat1) / 2) ** 2
         + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2)
    return 2 * 6371 * math.asin(math.sqrt(h))


class Airports:
    def __init__(self, directory="data/airports"):
        self.directory = Path(directory)
        self._lock = threading.Lock()
        self._index = None
        self._weather = {}

    def _download(self, name):
        path = self.directory / f"{name}.csv"
        fresh = path.is_file() and time.time() - path.stat().st_mtime < MAX_AGE
        if fresh:
            return path
        try:
            response = requests.get(
                f"{DATA_URL}{name}.csv", headers=HEADERS, timeout=60)
            response.raise_for_status()
        except requests.RequestException:
            if path.is_file():      # an old copy is better than nothing
                return path
            raise
        self.directory.mkdir(parents=True, exist_ok=True)
        partial = path.with_suffix(".part")
        partial.write_bytes(response.content)
        os.replace(partial, path)
        return path

    def _rows(self, name):
        with open(self._download(name), encoding="utf-8", newline="") as file:
            yield from csv.DictReader(file)

    def _load(self):
        with self._lock:
            if self._index is not None:
                return self._index
            airports, codes = {}, {}
            for row in self._rows("airports"):
                if row["type"] in AIRPORT_TYPES:
                    airports[row["ident"]] = row
            # ICAO codes win over IATA codes and local identifiers
            for field in ("ident", "icao_code", "iata_code"):
                for ident, row in airports.items():
                    if row.get(field):
                        codes.setdefault(row[field].upper(), ident)
            related = {}
            for name, key in (("runways", "airport_ident"),
                              ("airport-frequencies", "airport_ident"),
                              ("navaids", "associated_airport")):
                grouped = related[name] = {}
                for row in self._rows(name):
                    if row[key] in airports:
                        grouped.setdefault(row[key], []).append(row)
            self._index = airports, codes, related
            return self._index

    def alternatives(self, ident, count=5):
        """Nearest other large or medium airports with an open runway."""
        airports, _, related = self._load()

        def position(row):
            lat, lon = number(row["latitude_deg"]), number(row["longitude_deg"])
            return None if lat is None or lon is None else (lat, lon)

        here = position(airports[ident])
        if not here:
            return []
        found = []
        for other, row in airports.items():
            if other == ident or row["type"] == "small_airport":
                continue
            there = position(row)
            lengths = [
                number(r["length_ft"]) or 0
                for r in related["runways"].get(other, [])
                if r["closed"] != "1"
            ]
            if there and lengths:
                found.append((distance_km(here, there), other, max(lengths)))
        return [{
            "icao": airports[other].get("icao_code") or other,
            "name": airports[other]["name"],
            "distance": round(distance),
            "runway": longest or None,      # ft
        } for distance, other, longest in sorted(found)[:count]]

    def get(self, code):
        airports, codes, related = self._load()
        ident = codes.get(code.upper())
        if not ident:
            return None
        row = airports[ident]

        def end(runway, side):
            return {
                "ident": runway[f"{side}_ident"],
                "lat": number(runway[f"{side}_latitude_deg"]),
                "lon": number(runway[f"{side}_longitude_deg"]),
                "elevation": number(runway[f"{side}_elevation_ft"]),
                "heading": number(runway[f"{side}_heading_degT"]),
                "displaced": number(runway[f"{side}_displaced_threshold_ft"]),
            }

        return {
            "icao": row.get("icao_code") or ident,
            "iata": row.get("iata_code") or None,
            "name": row["name"],
            "municipality": row["municipality"],
            "country": row["iso_country"],
            "lat": number(row["latitude_deg"]),
            "lon": number(row["longitude_deg"]),
            "elevation": number(row["elevation_ft"]),
            "website": row.get("home_link") or None,
            "wikipedia": row.get("wikipedia_link") or None,
            "alternatives": self.alternatives(ident),
            "runways": [{
                "length": number(runway["length_ft"]),
                "width": number(runway["width_ft"]),
                "surface": runway["surface"],
                "lighted": runway["lighted"] == "1",
                "closed": runway["closed"] == "1",
                "ends": [end(runway, "le"), end(runway, "he")],
            } for runway in related["runways"].get(ident, [])],
            "frequencies": [{
                "type": f["type"],
                "description": f["description"],
                "mhz": number(f["frequency_mhz"]),
            } for f in related["airport-frequencies"].get(ident, [])],
            "navaids": [{
                "ident": n["ident"],
                "name": n["name"],
                "type": n["type"],
                "khz": number(n["frequency_khz"]),
            } for n in related["navaids"].get(ident, [])],
        }

    def weather(self, station):
        """Latest METAR (decoded) and TAF (text); None when there is none."""
        station = station.upper()
        entry = self._weather.get(station)
        if entry and time.monotonic() - entry[0] < WEATHER_SECONDS:
            return entry[1]

        def ask(kind, form):
            response = requests.get(
                WEATHER_URL + kind, params={"ids": station, "format": form},
                headers=HEADERS, timeout=15)
            response.raise_for_status()
            # 204 and an empty body mean there is no report
            return response if response.text.strip() else None

        metar = ask("metar", "json")
        taf = ask("taf", "raw")
        try:
            reports = metar.json() if metar else []
        except ValueError:
            reports = []
        result = {
            "metar": reports[0] if reports else None,
            "taf": taf.text.strip() if taf else None,
        }
        if len(self._weather) >= 500:
            self._weather.clear()
        self._weather[station] = (time.monotonic(), result)
        return result
