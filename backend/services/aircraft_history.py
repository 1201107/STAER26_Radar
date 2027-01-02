
from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
import threading
import time


class AircraftHistory:
    def __init__(self, max_positions=100, ttl_seconds=600):
        self.ttl_seconds = ttl_seconds
        self.last_seen = {}
        self.max_positions = max_positions
        self.positions = defaultdict(
            lambda: deque(maxlen=self.max_positions)
        )
        self._lock = threading.Lock()

    def update(self, aircraft_list):
        current_time = datetime.now(timezone.utc)

        now = time.monotonic()

        with self._lock:
            for aircraft in aircraft_list:
                hex_code = aircraft.get("hex")
                lat = aircraft.get("lat")
                lon = aircraft.get("lon")

                if not hex_code or lat is None or lon is None:
                    continue

                position = {
                    "lat": lat,
                    "lon": lon,
                    "altitude": aircraft.get("altitude"),
                    "speed": aircraft.get("speed"),
                    "track": aircraft.get("track"),
                    "vert_rate": aircraft.get("vert_rate"),
                    "timestamp": (current_time - timedelta(
                        seconds=aircraft.get("seen_pos") or 0
                    )).isoformat(timespec="microseconds"),
                }

                self.last_seen[hex_code] = now
                history = self.positions[hex_code]

                if history:
                    last = history[-1]

                    # Never go back in time when the source changes
                    if position["timestamp"] <= last["timestamp"]:
                        continue

                    if last["lat"] == lat and last["lon"] == lon:
                        continue

                history.append(position)

            for hex_code, seen in list(self.last_seen.items()):
                if now - seen > self.ttl_seconds:
                    del self.last_seen[hex_code]
                    self.positions.pop(hex_code, None)

    def get_history(self, hex_code):
        with self._lock:
            return list(self.positions.get(hex_code, []))

    def get_all_history(self):
        with self._lock:
            return {
                hex_code: list(history)
                for hex_code, history in self.positions.items()
            }
