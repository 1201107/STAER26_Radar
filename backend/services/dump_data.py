
from .api_service import ApiService
import os
import threading
import time
from datetime import datetime, timezone

class DumpData:
    FIELDS = [
        "hex",
        "flight",
        "lat",
        "lon",
        "altitude",
        "speed",
        "track",
        "vert_rate",
        "squawk",
        "category",
        "seen",
        "seen_pos"
    ]
    def __init__(self, refresh_interval=5):
        self.api_lookup = ApiService(os.getenv(
            "DUMP1090_URL",
            "https://ads-b.jcboliveira.xyz/dump1090/data"
        ))
        self.refresh_interval = refresh_interval
        self.aircraft = []
        self.last_updated = None
        self.last_error = None
        self._lock = threading.Lock()
        self._stop_event = threading.Event()
        self._thread = None

    def start(self):
        if self._thread and self._thread.is_alive():
            return
        self._stop_event.clear()
        self._thread = threading.Thread(
            target=self._life_cycle,
            daemon=True
        )
        self._thread.start()

    def stop(self):
        self._stop_event.set()
        if self._thread:
            self._thread.join()

    def _life_cycle(self):
        while not self._stop_event.is_set():
            try:
                self.refresh()
            except Exception as error:
                with self._lock:
                    self.last_error = str(error)
            self._stop_event.wait(self.refresh_interval)

    def refresh(self):
        data = self.api_lookup.fetch("/aircraft.json")
        parsed_aircraft = self.parse(data)

        with self._lock:
            self.aircraft = parsed_aircraft
            self.last_updated = datetime.now(
                timezone.utc
            ).isoformat()
            self.last_error = None

    @classmethod
    def parse(cls, data):
        aircraft_list = data.get("aircraft", [])
        parsed = []
        for aircraft in aircraft_list:
            item = {
                field: aircraft.get(field)
                for field in cls.FIELDS
            }
            if isinstance(item["flight"], str):
                item["flight"] = item["flight"].strip()
            parsed.append(item)
        return parsed

    def get_aircraft(self):
        with self._lock:
            return list(self.aircraft)

    def get_snapshot(self):
        with self._lock:
            return {
                "aircraft": list(self.aircraft),
                "last_updated": self.last_updated,
                "last_error": self.last_error
            }
