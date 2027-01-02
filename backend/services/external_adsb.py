import math
import os
import threading
import time

import requests

MAX_RADIUS_NM = 250   # limit of the /v2/point endpoint
REUSE_NM = 5          # pins closer than this share the same request
MIN_GAP = 2           # seconds between any two requests


def distance_nm(lat1, lon1, lat2, lon2):
    lat1, lon1, lat2, lon2 = map(math.radians, (lat1, lon1, lat2, lon2))
    a = (math.sin((lat2 - lat1) / 2) ** 2
         + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2)
    return 2 * 3440.065 * math.asin(math.sqrt(a))


def read_center(data):
    """Return (lat, lon) from a view message, or None if it is invalid."""
    try:
        lat, lon = float(data["lat"]), float(data["lon"])
    except (KeyError, TypeError, ValueError):
        return None
    if not (math.isfinite(lat) and math.isfinite(lon) and -90 <= lat <= 90):
        return None
    # Leaflet goes past 180 when the map is dragged around the world
    return lat, (lon + 180) % 360 - 180


def number(value):
    # adsb.lol reports the altitude of aircraft on the ground as "ground"
    return 0 if value == "ground" else value


class ExternalADSB:
    def __init__(self, interval=None, api_key=None):
        self.interval = float(interval or os.getenv("ADSBLOL_INTERVAL") or 40)
        self.api_key = api_key or os.getenv("ADSBLOL_API_KEY")
        self.enabled = os.getenv("ADSBLOL_ENABLED", "true").lower() != "false"
        self.cache = []          # requests made: (when, lat, lon)
        self.planes = {}         # hex -> (when last received, aircraft)
        # How long an aircraft is kept after adsb.lol last returned it
        self.keep = max(60, 4 * self.interval)
        self.blocked_until = 0
        self.last_request = 0
        self.last_error = None
        self.requests = 0        # requests made since the server started
        self.limited = 0         # "limit reached" answers in a row
        self._lock = threading.Lock()

    def status(self):
        """What the map shows next to the pin."""
        wait = self.blocked_until - time.monotonic()
        return {
            "error": self.last_error,
            "retry_in": math.ceil(wait) if self.last_error and wait > 0 else None,
            "requests": self.requests,
            "interval": self.interval,
        }

    def _is_cached(self, lat, lon):
        now = time.monotonic()
        return any(
            now - fetched_at < self.interval
            and distance_nm(lat, lon, c_lat, c_lon) <= REUSE_NM
            for fetched_at, c_lat, c_lon in self.cache
        )

    def get_region(self, lat, lon):
        """Return (version, aircraft) within MAX_RADIUS_NM of a point.

        adsb.lol is only called when the cache cannot answer and the limits
        allow it. The aircraft come from everything received recently, so a
        map move, a failed request or a missed reply does not make them
        disappear. version changes whenever there is something new.
        """
        if not self.enabled:
            return None, []

        # The lock also keeps several browsers from asking at the same time
        with self._lock:
            now = time.monotonic()
            if (not self._is_cached(lat, lon)
                    and now >= self.blocked_until
                    and now - self.last_request >= MIN_GAP):
                self._fetch(lat, lon)
            return self._known(lat, lon)

    def _known(self, lat, lon):
        now = time.monotonic()
        self.planes = {
            key: value for key, value in self.planes.items()
            if now - value[0] < self.keep
        }

        aircraft = []
        newest = None
        for key in sorted(self.planes):
            received, plane = self.planes[key]
            if distance_nm(lat, lon, plane["lat"], plane["lon"]) > MAX_RADIUS_NM:
                continue
            item = dict(plane)
            for field in ("seen", "seen_pos"):
                if item[field] is not None or field == "seen_pos":
                    item[field] = round((item[field] or 0) + now - received, 1)
            aircraft.append(item)
            newest = max(newest or received, received)

        return (newest, tuple(p["hex"] for p in aircraft)), aircraft

    def _fetch(self, lat, lon):
        self.last_request = time.monotonic()
        self.requests += 1
        try:
            response = requests.get(
                f"https://api.adsb.lol/v2/point/{lat:.4f}/{lon:.4f}/{MAX_RADIUS_NM}",
                headers={"x-api-key": self.api_key} if self.api_key else {},
                timeout=10
            )
            if response.status_code == 429:
                wait = response.headers.get("Retry-After", "")
                # Without a hint, wait longer each time: 10 min up to 1 hour
                wait = (int(wait) if wait.isdigit()
                        else min(600 * 2 ** self.limited, 3600))
                self.limited += 1
                self.blocked_until = time.monotonic() + wait
                self.last_error = "adsb.lol request limit reached"
                return None
            response.raise_for_status()
            aircraft = self.parse(response.json())
        except (requests.RequestException, ValueError) as error:
            print(f"External ADS-B error: {error}")
            self.blocked_until = time.monotonic() + 30
            self.last_error = "adsb.lol unavailable"
            return None

        self.last_error = None
        self.limited = 0
        now = time.monotonic()
        self.cache = [e for e in self.cache if now - e[0] < self.keep][-20:]
        self.cache.append((now, lat, lon))
        for plane in aircraft:
            if plane["lat"] is not None and plane["lon"] is not None:
                self.planes[plane["hex"].lower()] = (now, plane)

    @staticmethod
    def parse(data):
        return [
            {
                "hex": plane["hex"],
                # bit 1 of dbFlags marks military aircraft
                "military": bool(plane.get("dbFlags", 0) & 1),
                "flight": (plane.get("flight") or "").strip() or None,
                "lat": plane.get("lat"),
                "lon": plane.get("lon"),
                "altitude": number(plane.get("alt_baro")),
                "speed": plane.get("gs"),
                "track": plane.get("track", plane.get("true_heading")),
                "vert_rate": plane.get("baro_rate", plane.get("geom_rate")),
                "squawk": plane.get("squawk"),
                "category": plane.get("category"),
                "seen": plane.get("seen"),
                "seen_pos": plane.get("seen_pos"),
            }
            for plane in data.get("ac") or []
            if plane.get("hex")
        ]
