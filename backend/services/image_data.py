
import requests
from pathlib import Path
from PIL import Image, ImageOps


class ImageData:
    def __init__(self):
        self.storage_path = Path("data/images")
        self.last_stored_image_path=None
        self.storage_path.mkdir(parents=True, exist_ok=True)

    def get_image(self, link, image_type, filename=None):
        if not link:
            return None

        if image_type not in ("aircraft", "airport"):
            return None

        try:
            if filename is None:
                filename = link.split("/")[-1].split("?")[0]

            image_path = self.storage_path / filename
            if image_path.exists():
                return str(image_path)

            response = requests.get(link, timeout=7)
            response.raise_for_status()

            image_path.write_bytes(response.content)
            return str(image_path)

        except requests.RequestException as error:
            print(f"Image download failed: {error}")
            return None

    def get_aircraft(self,link,type="aircraft"):
        return self.get_image(link,type)

    def get_airport(self,link,type="airport"):
        return self.get_image(link,type)

