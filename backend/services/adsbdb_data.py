from .api_service import ApiService
import requests

class ADSBdb:
    def __init__(self):
        self.api_lookup = ApiService("https://api.adsbdb.com/v0")

    def get_aircraft(self, hex_code):
        if not hex_code:
            return None
        endpoint = f"/aircraft/{hex_code}"
        params = {}
        try:
            return self.api_lookup.fetch(
                endpoint,
                params=params or None
            )

        except requests.HTTPError as error:
            if error.response.status_code == 404:
                print(f"Aircraft {hex_code} not found in ADSBdb")
                return None
            raise

    def get_flight(self, callsign):
        endpoint = f"/callsign/{callsign}"
        params={}
        if not callsign:
            return None
        try:
            return self.api_lookup.fetch(
                endpoint,
                params=params or None
            )

        except requests.HTTPError as error:
            if error.response.status_code == 404:
                print(f"Flight {callsign} not found in ADSBdb")
                return None
            raise


    def get_airline(self, ICAO, IATA=None):
        if not ICAO and not IATA:
            return None
        
        





        