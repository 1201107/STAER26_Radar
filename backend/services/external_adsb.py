
import requests


class ExternalADSB:
    def __init__(self, latitude, longitude, radius=100):
        self.url = (
            f"https://api.adsb.lol/v2/point/"
            f"{latitude}/{longitude}/{radius}"
        )

    def get_aircraft(self):
        try:
            response = requests.get(
                self.url,
                timeout=10
            )
            response.raise_for_status()

            data = response.json()

            return [
                {
                    "hex": plane.get("hex"),
                    "flight": (plane.get("flight") or "").strip() or None,
                    "lat": plane.get("lat"),
                    "lon": plane.get("lon"),
                    "altitude": plane.get("alt_baro"),
                    "speed": plane.get("gs"),
                    "track": plane.get("track"),
                    "vert_rate": plane.get("baro_rate"),
                    "squawk": plane.get("squawk"),
                    "category": plane.get("category"),
                    "seen": plane.get("seen"),
                    "seen_pos": plane.get("seen_pos"),
                }
                for plane in data.get("ac", [])
                if plane.get("hex")
            ]

        except requests.RequestException as error:
            print(f"External ADS-B error: {error}")
            return []
