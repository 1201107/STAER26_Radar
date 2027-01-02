
import asyncio
import json

from pathlib import Path

from fastapi import APIRouter, Request, HTTPException, WebSocket
from fastapi import Path as PathParam
from fastapi.websockets import WebSocketDisconnect
from fastapi.responses import FileResponse
from concurrent.futures import ThreadPoolExecutor, TimeoutError

from services import merge_aircraft, read_center

router = APIRouter()

HEX_PATTERN = r"^~?[0-9a-fA-F]{6}$"
CALLSIGN_PATTERN = r"^[A-Za-z0-9]{2,8}$"
AIRPORT_PATTERN = r"^[A-Za-z0-9-]{3,8}$"


@router.get("/")
def root():
    return {
        "application": "Aircraft Tracker API",
        "status": "running"
    }


# LIVE AIRCRAFT DATA
def read_pin(text):
    """Parse a {"type": "pin", ...} message.

    Returns (True, (lat, lon)) to set the pin, (True, None) to remove it and
    (False, None) for anything else.
    """
    try:
        data = json.loads(text)
    except (TypeError, ValueError):
        return False, None
    if not isinstance(data, dict) or data.get("type") != "pin":
        return False, None
    if data.get("lat") is None and data.get("lon") is None:
        return True, None
    center = read_center(data)
    return center is not None, center


@router.websocket("/ws/aircraft")
async def aircraft_websocket(websocket: WebSocket):
    await websocket.accept()
    dump_data = websocket.app.state.dump_data
    history = websocket.app.state.history
    external = websocket.app.state.external
    enricher = websocket.app.state.enricher

    pin = None                # adsb.lol is only used while a pin is set
    external_task = None      # request running in a worker thread
    external_version = None   # changes when the external data does
    external_aircraft = []
    last_sent = None

    # Listen while sending: the browser sends the pin, and a closed
    # connection is noticed even when there is no new data
    receiver = asyncio.create_task(websocket.receive())

    try:
        while True:
            if receiver.done():
                message = receiver.result()
                if message["type"] == "websocket.disconnect":
                    break
                valid, new_pin = read_pin(message.get("text"))
                if valid and new_pin != pin:
                    pin = new_pin
                    # A request still running belongs to the old pin
                    external_task = None
                    if pin is None:
                        external_version, external_aircraft = None, []
                receiver = asyncio.create_task(websocket.receive())

            # Never wait for adsb.lol here: local data must keep flowing
            if external_task and external_task.done():
                external_version, external_aircraft = external_task.result()
                external_task = None
            if pin and external_task is None:
                external_task = asyncio.create_task(
                    asyncio.to_thread(external.get_region, *pin))

            snapshot = dump_data.get_snapshot()
            state = (snapshot["last_updated"], external_version,
                     external.last_error, pin, enricher.version)
            if state != last_sent:
                aircraft = merge_aircraft(
                    snapshot["aircraft"], external_aircraft)
                history.update(aircraft)
                snapshot["aircraft"] = enricher.annotate(aircraft)
                snapshot["history"] = {
                    plane["hex"]: history.get_history(plane["hex"])
                    for plane in aircraft
                }
                snapshot["external_error"] = (
                    external.last_error if pin else None)
                snapshot["external_status"] = (
                    external.status() if pin else None)
                await websocket.send_json(snapshot)
                last_sent = state
            await asyncio.wait({receiver}, timeout=0.25)

    except WebSocketDisconnect:
        pass
    finally:
        receiver.cancel()
        if external_task:
            external_task.cancel()
        print("Aircraft WebSocket disconnected")


# AIRCRAFT ENRICHMENT
@router.get("/aircraft/{hex_code}/details")
def aircraft_details(
    request: Request,
    hex_code: str = PathParam(pattern=HEX_PATTERN)
):
    adsb = request.app.state.adsb
    metadata = adsb.get_aircraft(hex_code)
    if not metadata:
        raise HTTPException(
            status_code=404,
            detail="Aircraft metadata not found"
        )

    aircraft = metadata.get("response", {}).get("aircraft")
    if not aircraft:
        raise HTTPException(
            status_code=404,
            detail="Aircraft details unavailable"
        )
    return aircraft


# FLIGHT ENRICHMENT
@router.get("/flights/{callsign}")
def flight_details(
    request: Request,
    callsign: str = PathParam(pattern=CALLSIGN_PATTERN)
):
    adsb = request.app.state.adsb
    metadata = adsb.get_flight(callsign)
    if not metadata:
        raise HTTPException(
            status_code=404,
            detail="Flight information not found"
        )

    route = metadata.get("response", {}).get("flightroute")
    if not route:
        raise HTTPException(
            status_code=404,
            detail="Flight route unavailable"
        )
    return route


# AIRPORTS
def find_airport(request, code):
    airport = request.app.state.airports.get(code)
    if not airport:
        raise HTTPException(status_code=404, detail="Airport not found")
    return airport


@router.get("/airports/{code}")
def airport_details(
    request: Request,
    code: str = PathParam(pattern=AIRPORT_PATTERN)
):
    return find_airport(request, code)


@router.get("/airports/{code}/weather")
def airport_weather(
    request: Request,
    code: str = PathParam(pattern=AIRPORT_PATTERN)
):
    airport = find_airport(request, code)
    return request.app.state.airports.weather(airport["icao"])


# AIRCRAFT IMAGE
@router.get("/aircraft/{hex_code}/image")
def aircraft_image(
    request: Request,
    hex_code: str = PathParam(pattern=HEX_PATTERN)
):
    adsb = request.app.state.adsb
    image_data = request.app.state.image_data
    metadata = adsb.get_aircraft(hex_code)
    if not metadata:
        raise HTTPException(
            status_code=404,
            detail="Aircraft metadata not found"
        )

    aircraft = metadata.get("response", {}).get("aircraft", {})
    image_url = (
        aircraft.get("url_photo_thumbnail")
        or aircraft.get("url_photo")
    )

    if not image_url:
        raise HTTPException(
            status_code=404,
            detail="Aircraft photograph unavailable"
        )
    image_path = image_data.get_aircraft(image_url)

    if not image_path or not Path(image_path).is_file():
        raise HTTPException(
            status_code=502,
            detail="Could not retrieve aircraft photograph"
        )
    return FileResponse(image_path)



# API HEALTH CHECK
@router.get("/healthy-api")
def healthy_api(request: Request):
    dump_data = request.app.state.dump_data
    adsb = request.app.state.adsb
    image_data = request.app.state.image_data

    def check_dump():
        snapshot = dump_data.get_snapshot()
        if snapshot["last_error"]:
            raise Exception(snapshot["last_error"])
        if snapshot["last_updated"] is None:
            raise Exception("No ADS-B data received yet")
        return snapshot

    def check_aircraft():
        return adsb.get_aircraft("AB8C19", use_cache=False)

    def check_flight():
        return adsb.get_flight("DAL109", use_cache=False)

    def check_image():
        metadata = adsb.get_aircraft("AB8C19", use_cache=False)
        if not metadata:
            return None
        aircraft = metadata.get("response", {}).get("aircraft", {})
        image_url = (
            aircraft.get("url_photo_thumbnail")
            or aircraft.get("url_photo")
        )
        if not image_url:
            return None
        return image_data.get_aircraft(image_url)

    checks = {
        "dump1090": check_dump,
        "adsbdb_aircraft": check_aircraft,
        "adsbdb_flight": check_flight,
        "image": check_image
    }
    results = {}

    def execute_check(function):
        try:
            response = function()
            if response is None:
                return {
                    "status": "no_data",
                    "response": None,
                    "error": "No data returned"
                }
            return {
                "status": "healthy",
                "response": response,
                "error": None
            }
        except Exception as error:
            return {
                "status": "unhealthy",
                "response": None,
                "error": str(error)
            }

    with ThreadPoolExecutor(max_workers=len(checks)) as executor:
        futures = {
            name: executor.submit(execute_check, function)
            for name, function in checks.items()
        }
        for name, future in futures.items():
            try:
                results[name] = future.result(timeout=20)
            except TimeoutError:
                results[name] = {
                    "status": "unhealthy",
                    "response": None,
                    "error": "Request timed out"
                }
    statuses = [result["status"] for result in results.values()]
    if all(status == "healthy" for status in statuses):
        overall_status = "healthy"
    elif all(status == "unhealthy" for status in statuses):
        overall_status = "unhealthy"
    else:
        overall_status = "degraded"
    return {
        "status": overall_status,
        "results": results
    }
