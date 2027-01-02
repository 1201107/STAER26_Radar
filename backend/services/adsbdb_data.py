from .api_service import ApiService
import requests
import time

class ADSBdb:
    def __init__(self):
        self.api_lookup = ApiService("https://api.adsbdb.com/v0")
        self.cache = {}
        self.cache_ttl = 3600

    def _cached_fetch(self, endpoint, use_cache=True):
        """Fetch with a 1 h cache. "Not found" answers are cached too."""
        entry = self.cache.get(endpoint)
        if use_cache and entry and time.monotonic() - entry[0] < self.cache_ttl:
            return entry[1]
        try:
            data = self.api_lookup.fetch(endpoint)
        except requests.HTTPError as error:
            if error.response.status_code != 404:
                raise
            data = None
        if len(self.cache) >= 5000:
            self.cache.clear()
        self.cache[endpoint] = (time.monotonic(), data)
        return data

    def get_aircraft(self, hex_code, use_cache=True):
        # "~" addresses are not ICAO, so adsbdb cannot know them
        if not hex_code or hex_code.startswith("~"):
            return None
        return self._cached_fetch(f"/aircraft/{hex_code}", use_cache)

    def get_flight(self, callsign, use_cache=True):
        if not callsign:
            return None
        return self._cached_fetch(f"/callsign/{callsign}", use_cache)


    def get_airline(self, ICAO, IATA=None):
        if not ICAO and not IATA:
            return None
        
        





        