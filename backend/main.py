
from contextlib import asynccontextmanager
from pathlib import Path

import requests
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from services import (
    DumpData, ADSBdb, ImageData, AircraftHistory, ExternalADSB,
    Enricher, Airports
)
from api.routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    dump_data = DumpData(refresh_interval=5)
    adsb = ADSBdb()
    image_data = ImageData()
    history = AircraftHistory(max_positions=100)

    app.state.dump_data = dump_data
    app.state.adsb = adsb
    app.state.image_data = image_data
    app.state.history = history
    app.state.airports = Airports()
    app.state.external = ExternalADSB()
    enricher = Enricher()
    app.state.enricher = enricher

    dump_data.start()
    enricher.start()
    print("Aircraft Tracker API started")
    yield
    dump_data.stop()
    enricher.stop()
    print("Aircraft Tracker API stopped")


app = FastAPI(
    title="Aircraft Tracker",
    description="ADS-B aircraft tracking API",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(router, prefix="/api")

@app.exception_handler(requests.RequestException)
def upstream_error(request, error):
    return JSONResponse(
        status_code=502,
        content={"detail": "External service unavailable"}
    )

image_directory = Path("data/images")
image_directory.mkdir(parents=True, exist_ok=True)

app.mount(
    "/images",
    StaticFiles(directory=str(image_directory)),
    name="images"
)
