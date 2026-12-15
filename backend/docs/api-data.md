# Aircraft Data — Sources and Fields

## 1. Overview

The aircraft tracker uses two external data sources to collect information about aircraft.

| Source | Purpose | Service |
|---|---|---|
| Dump1090 ADS-B | Live aircraft data | `DumpData` |
| ADSBdb | Aircraft metadata and flight routes | `ADSBdb` |
| Airport-data.com | Aircraft photographs (image URLs supplied by ADSBdb) | `ImageData` downloads and caches images |

The application separates data into two categories:

- **Live data:** continuously updated and delivered to the frontend through a WebSocket.
- **Enrichment data:** requested by the frontend when needed through HTTP endpoints.

---

## 2. Live ADS-B Data

**Origin:** Dump1090 API  
**URL:** `https://ads-b.jcboliveira.xyz/dump1090/data/aircraft.json`  
**Python service:** `services/dump_data.py`  
**Class:** `DumpData`

This information is received from the ADS-B receiver and represents the aircraft's current state.

| Field | Example | Description | Status |
|---|---|---|---|
| `hex` | `ab8c19` | Aircraft Mode-S hexadecimal address | Available |
| `flight` | `DAL109` | Aircraft callsign | Available |
| `lat` | `41.709641` | Current latitude | Available |
| `lon` | `-8.087436` | Current longitude | Available |
| `altitude` | `31000` | Aircraft altitude, normally in feet | Available |
| `speed` | `485` | Ground speed, normally in knots | Available |
| `track` | `280` | Direction of travel in degrees | Available |
| `vert_rate` | `0` | Vertical speed, normally in feet per minute | Available |
| `squawk` | `6035` | Transponder code | Available |
| `category` | `A5` | ADS-B aircraft emitter category | Available |
| `seen` | `0.1` | Seconds since the last message was received | Available |
| `seen_pos` | `0.2` | Seconds since the last position update | Available |

### Purpose

This data is responsible for:

- Displaying aircraft on the map.
- Updating aircraft positions.
- Showing altitude, speed and heading.
- Displaying the callsign and transponder code.
- Monitoring whether an aircraft's information is becoming stale.

### Implementation

The `DumpData` class already:

- Fetches the ADS-B data periodically.
- Parses the aircraft list.
- Stores the latest aircraft information.
- Uses a lock to protect shared data.
- Provides a snapshot through `get_snapshot()`.

**Frontend delivery:** WebSocket.

---

## 3. Aircraft Metadata

**Origin:** ADSBdb API  
**Base URL:** `https://api.adsbdb.com/v0`  
**Endpoint:** `/aircraft/{hex_code}`  
**Python service:** `services/adsbdb_data.py`  
**Class:** `ADSBdb`

This information identifies the aircraft itself. Unlike live ADS-B data, it does not need to be continuously updated.

| Field | Example | Description | Status |
|---|---|---|---|
| `type` | `767 432ER` | Aircraft model designation | Available |
| `icao_type` | `B764` | ICAO aircraft type designator | Available |
| `manufacturer` | `Boeing` | Aircraft manufacturer | Available |
| `mode_s` | `AB8C19` | Mode-S hexadecimal address | Available |
| `registration` | `N843MH` | Aircraft registration | Available |
| `registered_owner_country_iso_name` | `US` | Owner's country code | Available |
| `registered_owner_country_name` | `United States` | Owner's country | Available |
| `registered_owner_operator_flag_code` | `DAL` | Operator flag code | Available |
| `registered_owner` | `Delta Air Lines` | Registered owner/operator | Available |
| `url_photo` | Image URL | Full aircraft photograph | Available |
| `url_photo_thumbnail` | Image URL | Aircraft thumbnail | Available |

### Purpose

This data is responsible for:

- Displaying aircraft manufacturer and model.
- Showing the registration number.
- Identifying the aircraft operator or registered owner.
- Showing aircraft photographs.
- Providing additional aircraft information when selected.

### Frontend delivery

HTTP endpoint, requested when the user selects an aircraft or opens its details.

---

## 4. Flight Information and Route

**Origin:** ADSBdb API  
**Endpoint:** `/callsign/{callsign}`  
**Python service:** `services/adsbdb_data.py`  
**Class:** `ADSBdb`

This information describes the flight associated with an aircraft callsign.

### Flight identification

| Field | Example | Description | Status |
|---|---|---|---|
| `callsign` | `DAL109` | Flight callsign | Available |
| `callsign_icao` | `DAL109` | ICAO callsign | Available |
| `callsign_iata` | `DL109` | IATA flight number | Available |

### Airline information

| Field | Example | Description | Status |
|---|---|---|---|
| `airline.name` | `Delta Air Lines` | Airline name | Available |
| `airline.icao` | `DAL` | ICAO airline code | Available |
| `airline.iata` | `DL` | IATA airline code | Available |
| `airline.country` | `United States` | Airline country | Available |
| `airline.country_iso` | `US` | Airline country code | Available |
| `airline.callsign` | `DELTA` | Radio callsign | Available |

### Origin airport

| Field | Example | Description | Status |
|---|---|---|---|
| `origin.name` | `Adolfo Suárez Madrid–Barajas Airport` | Airport name | Available |
| `origin.iata_code` | `MAD` | IATA airport code | Available |
| `origin.icao_code` | `LEMD` | ICAO airport code | Available |
| `origin.municipality` | `Madrid` | City | Available |
| `origin.country_name` | `Spain` | Country | Available |
| `origin.country_iso_name` | `ES` | Country code | Available |
| `origin.latitude` | `40.47193` | Airport latitude | Available |
| `origin.longitude` | `-3.56264` | Airport longitude | Available |
| `origin.elevation` | `1998` | Airport elevation, normally in feet | Available |

### Destination airport

| Field | Example | Description | Status |
|---|---|---|---|
| `destination.name` | `Hartsfield Jackson Atlanta International Airport` | Airport name | Available |
| `destination.iata_code` | `ATL` | IATA airport code | Available |
| `destination.icao_code` | `KATL` | ICAO airport code | Available |
| `destination.municipality` | `Atlanta` | City | Available |
| `destination.country_name` | `United States` | Country | Available |
| `destination.country_iso_name` | `US` | Country code | Available |
| `destination.latitude` | `33.6367` | Airport latitude | Available |
| `destination.longitude` | `-84.4281` | Airport longitude | Available |
| `destination.elevation` | `1026` | Airport elevation, normally in feet | Available |

### Purpose

This data is responsible for:

- Showing the flight number and airline.
- Displaying the origin and destination.
- Drawing the planned route between airports.
- Displaying airport names and locations.
- Providing context about the aircraft's current journey.

### Frontend delivery

HTTP endpoint, requested when the user opens flight information or selects a route-related action.

---

## 5. Aircraft Images

**Origin:** Image URLs provided by ADSBdb aircraft metadata.  
**Image host:** `airport-data.com`  
**Python service:** `services/image_data.py`  
**Class:** `ImageData`

| Field | Description | Status |
|---|---|---|
| `url_photo` | Full aircraft photograph URL | Available |
| `url_photo_thumbnail` | Thumbnail photograph URL | Available |
| Local image path | Path to downloaded and cached image | Available |

### Purpose

- Display aircraft photographs.
- Avoid repeatedly downloading the same photograph.
- Serve locally cached images to the frontend.

### Implementation

`ImageData` already:

- Downloads images from URLs.
- Saves images under `data/images`.
- Reuses an existing image if it has already been downloaded.
- Returns the local image path.

**Frontend delivery:** HTTP endpoint returning an image, or a static URL served by FastAPI.

---

## 6. Data Flow

```text
                    DUMP1090 API
                         |
                         v
                      DumpData
                         |
                    Live Snapshot
                         |
                         v
                  WebSocket /ws/aircraft
                         |
                         v
                      FRONTEND
                         |
                User selects aircraft
                         |
                         v
                   HTTP REQUEST
                         |
                         v
                       ADSBdb
                    /          \
                   v            v
           Aircraft details   Flight route
                   |            |
                   v            v
                ImageData    Airport data
                   |
                   v
              Local image cache
                   |
                   v
                FRONTEND
```

