
from collections import defaultdict, deque
from datetime import datetime, timezone
import threading


class AircraftHistory:
    def __init__(self, max_positions=100):
        self.max_positions = max_positions
        self.positions = defaultdict(
            lambda: deque(maxlen=self.max_positions)
        )
        self._lock = threading.Lock()

    def update(self, aircraft_list):
        timestamp = datetime.now(timezone.utc).isoformat()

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
                    "timestamp": timestamp,
                }

                history = self.positions[hex_code]

                # Avoid storing duplicate positions
                if history:
                    last = history[-1]

                    if last["lat"] == lat and last["lon"] == lon:
                        continue

                history.append(position)

    def get_history(self, hex_code):
        with self._lock:
            return list(self.positions.get(hex_code, []))

    def get_all_history(self):
        with self._lock:
            return {
                hex_code: list(history)
                for hex_code, history in self.positions.items()
            }
