import time
from pathlib import Path
from services import DumpData, ADSBdb, ImageData

dump_data = DumpData(refresh_interval=5)
adsb = ADSBdb()
image_data=ImageData()

aircraft_cache = {}
flight_cache = {}

aircraft_printed = False
dump_data.start()

try:
    while True:
        snapshot = dump_data.get_snapshot()
        aircraft = snapshot["aircraft"]

        print(f"\nAircraft detected: {len(aircraft)}")
        print(f"Last update: {snapshot['last_updated']}")

        if not aircraft_printed:
            for plane in aircraft:
                hex_code = plane.get("hex")
                callsign = plane.get("flight")

                if not hex_code or not callsign:
                    continue

                callsign = callsign.strip()

                # Get aircraft metadata
                if hex_code not in aircraft_cache:
                    aircraft_cache[hex_code] = adsb.get_aircraft(hex_code)

                metadata = aircraft_cache[hex_code]

                if not metadata:
                    continue

                aircraft_info = metadata.get(
                    "response", {}
                ).get("aircraft", {})

                if not aircraft_info:
                    continue

                # Only continue if at least one photo URL exists
                image_url = aircraft_info.get("url_photo")
                thumbnail_url = aircraft_info.get("url_photo_thumbnail")

                if image_url is None and thumbnail_url is None:
                    continue

                # Get flight metadata
                if callsign not in flight_cache:
                    flight_cache[callsign] = adsb.get_flight(callsign)

                flight_metadata = flight_cache[callsign]

                if not flight_metadata:
                    continue

                route = flight_metadata.get(
                    "response", {}
                ).get("flightroute", {})

                if not route:
                    continue

                print("\n========================================")
                print("          COMPLETE AIRCRAFT")
                print("========================================")

                print("\n--- LIVE ADS-B DATA ---")
                for key, value in plane.items():
                    print(f"{key}: {value}")

                print("\n--- AIRCRAFT METADATA ---")
                for key, value in aircraft_info.items():
                    print(f"{key}: {value}")

                print("\n--- FLIGHT ROUTE ---")
                for key, value in route.items():
                    print(f"{key}: {value}")

                print("\n--- AIRCRAFT PHOTOS ---")
                print(f"Photo: {image_url}")
                print(f"Thumbnail: {thumbnail_url}")
                path_natural=image_data.get_aircraft(thumbnail_url)
                aircraft_printed = True
                break

            if not aircraft_printed:
                print("\nWaiting for an aircraft with photo metadata...")

        time.sleep(4)
        aircraft_printed = False

except KeyboardInterrupt:
    print("\nStopping aircraft service...")

finally:
    dump_data.stop()