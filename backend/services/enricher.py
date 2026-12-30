import os
import re
import threading
import time

import requests

from .api_service import ApiService

HEX = re.compile(r"^[0-9a-f]{6}$")
CALLSIGN = re.compile(r"^[A-Z0-9]{2,8}$")
CACHE_SECONDS = 6 * 3600
WANTED_SECONDS = 30      # forget aircraft that are no longer on screen


def airport(data):
    if not data:
        return None
    code = data.get("iata_code") or data.get("icao_code")
    if not code:
        return None
    return {"code": code, "name": data.get("name") or code}


class Enricher:
    """Looks up airline, country and route in adsbdb, one at a time and in
    the background, so that the live data never waits for it."""

    def __init__(self, interval=None):
        self.interval = float(interval or os.getenv("ADSBDB_INTERVAL") or 0.5)
        self.api = ApiService("https://api.adsbdb.com/v0")
        self.cache = {}       # (hex, callsign) -> (when, details)
        self.wanted = {}      # (hex, callsign) -> last time on screen
        self.version = 0      # changes when new details arrive
        self.blocked_until = 0
        self._lock = threading.Lock()
        self._stop_event = threading.Event()
        self._thread = None

    @staticmethod
    def key(plane):
        return (plane["hex"].lower(),
                (plane.get("flight") or "").strip().upper())

    def annotate(self, aircraft):
        """Return the aircraft with the details known so far, and queue
        the ones still missing."""
        now = time.monotonic()
        result = []
        with self._lock:
            for plane in aircraft:
                key = self.key(plane)
                entry = self.cache.get(key)
                if not entry or now - entry[0] > CACHE_SECONDS:
                    self.wanted[key] = now
                details = entry[1] if entry else {}
                result.append({
                    **plane,
                    "airline": details.get("airline"),
                    "country": details.get("country"),
                    "origin": details.get("origin"),
                    "destination": details.get("destination"),
                    "looked_up": entry is not None,
                })
        return result

    def _next(self):
        now = time.monotonic()
        with self._lock:
            while self.wanted:
                key = next(iter(self.wanted))
                if now - self.wanted[key] <= WANTED_SECONDS:
                    return key
                del self.wanted[key]
        return None

    def _get(self, endpoint, params=None):
        """Return the "response" object, or {} when adsbdb does not know."""
        try:
            data = self.api.fetch(endpoint, params)
        except requests.HTTPError as error:
            if error.response.status_code in (400, 404):
                return {}
            raise
        response = data.get("response")
        return response if isinstance(response, dict) else {}

    def lookup(self, hex_code, callsign):
        callsign = callsign if CALLSIGN.match(callsign) else ""
        found = {}
        if HEX.match(hex_code):
            found = self._get(
                f"/aircraft/{hex_code}",
                {"callsign": callsign} if callsign else None)
        # Unknown aircraft can still have a known route
        if not found and callsign:
            found = self._get(f"/callsign/{callsign}")

        plane = found.get("aircraft") or {}
        route = found.get("flightroute") or {}
        return {
            "airline": (route.get("airline") or {}).get("name"),
            "country": plane.get("registered_owner_country_name")
            or plane.get("owner_country"),
            "origin": airport(route.get("origin")),
            "destination": airport(route.get("destination")),
        }

    def step(self):
        """Look up one queued aircraft."""
        if time.monotonic() < self.blocked_until:
            return
        key = self._next()
        if not key:
            return
        try:
            details = self.lookup(*key)
        except requests.HTTPError as error:
            wait = None
            if error.response.status_code == 429:
                wait = error.response.headers.get("Retry-After", "")
            self.blocked_until = time.monotonic() + (
                int(wait) if wait and wait.isdigit() else 60)
            return
        except (requests.RequestException, ValueError) as error:
            print(f"adsbdb lookup failed: {error}")
            self.blocked_until = time.monotonic() + 30
            return

        with self._lock:
            if len(self.cache) >= 5000:
                self.cache.clear()
            self.cache[key] = (time.monotonic(), details)
            self.wanted.pop(key, None)
            self.version += 1

    def start(self):
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def stop(self):
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=20)

    def _run(self):
        while not self._stop_event.wait(self.interval):
            try:
                self.step()
            except Exception as error:
                print(f"Enricher error: {error}")
                self.blocked_until = time.monotonic() + 30
