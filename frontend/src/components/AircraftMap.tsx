
import { emergency } from "../services/emergency";
import { Fragment, useEffect, useState } from "react";
import { divIcon } from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
  useMapEvents,
  Circle,
} from "react-leaflet";

import type {
  Aircraft,
  AircraftPosition,
  FlightRoute,
  Pin,
  Airport,
  ExternalStatus,
} from "../types/aircraft";
import { greatCircle, isRouteDoubtful } from "../services/geo";
import { airportLink } from "../services/airports";

// Radius that adsb.lol covers around the pin (250 nautical miles)
const PIN_RADIUS_METERS = 250 * 1852;

const pinIcon = divIcon({
  className: "pin-icon-wrapper",
  html: `<div style="font-size: 30px; line-height: 30px;">📍</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 28],
});

// While placing a pin, the next click on the map sets it
function PinStatus({ status, planes }: { status: ExternalStatus; planes: number }) {
  const wait = status.retry_in;
  return (
    <div className={`pin-status${status.error ? " failed" : ""}`} role="status">
      {status.error ? (
        <>
          <strong>{status.error}</strong>
          {wait !== null &&
            ` · next try in ${wait >= 60 ? `${Math.ceil(wait / 60)} min` : `${wait} s`}`}
        </>
      ) : (
        `adsb.lol: ${planes} aircraft shown · every ${status.interval} s`
      )}
      {` · ${status.requests} requests since the server started`}
    </div>
  );
}

function PinPlacer({
  active,
  onPlace,
}: {
  active: boolean;
  onPlace: (pin: Pin) => void;
}) {
  const map = useMapEvents({
    click(event) {
      if (!active) return;
      // Leaflet goes past 180 when dragged around the world
      const { lat, lng } = event.latlng.wrap();
      onPlace({ lat, lon: lng });
    },
  });

  useEffect(() => {
    map.getContainer().style.cursor = active ? "crosshair" : "";
  }, [map, active]);

  return null;
}

// Color based on vertical rate
function getAircraftColor(vertRate: number | null): string {
  if (vertRate === null) return "#9ca3af";
  if (vertRate > 0) return "#22c55e";
  if (vertRate < 0) return "#ef4444";
  return "#9ca3af";
}

function AirportPopup({
  title,
  airport,
}: {
  title: string;
  airport: FlightRoute["origin"];
}) {
  if (!airport) return null;
  const code = airport.icao_code ?? airport.iata_code;

  return (
    <Popup>
      <div>
        <strong>{title}</strong>
        <hr />
        <div>{airport.name ?? "Unknown airport"}</div>
        <div>
          {[airport.iata_code, airport.icao_code, airport.municipality, airport.country_name]
            .filter(Boolean)
            .join(" · ")}
        </div>
        {code && (
          <a href={airportLink(code)} target="_blank">
            Airport page ↗
          </a>
        )}
      </div>
    </Popup>
  );
}

// Icons are reused: a new one on every update would redraw the marker
const iconCache = new Map<string, ReturnType<typeof divIcon>>();

// Create plane icon rotated according to its track
function createAircraftIcon(aircraft: Aircraft) {
  const color = getAircraftColor(aircraft.vert_rate);
  const rotation = Math.round(aircraft.track ?? 0) % 360;

  const urgent = emergency(aircraft) !== null;
  const key = `${color}-${rotation}-${urgent}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const icon = divIcon({
    className: urgent ? "aircraft-icon-wrapper emergency-marker" : "aircraft-icon-wrapper",
    html: `
      <div style="
        width: 36px;
        height: 36px;
        transform: rotate(${rotation}deg);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <svg viewBox="0 0 24 24"
             width="32"
             height="32"
             xmlns="http://www.w3.org/2000/svg">
          <path
            d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5L21 16z"
            fill="${color}"
            stroke="#ffffff"
            stroke-width="0.5"
          />
        </svg>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });

  iconCache.set(key, icon);
  return icon;
}

// Create airport icon
const airportIcon = divIcon({
  className: "airport-icon-wrapper",
  html: `
    <div style="
      width: 34px;
      height: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #1e293b;
      border: 2px solid #38bdf8;
      border-radius: 50%;
      color: #38bdf8;
      font-size: 19px;
      box-shadow: 0 0 10px rgba(56,189,248,0.5);
    ">
      ✈
    </div>
  `,
  iconSize: [34, 34],
  iconAnchor: [17, 17],
});

// Calculate a point ahead of the aircraft
function getDirectionEndpoint(
  lat: number,
  lon: number,
  bearing: number,
  distanceKm: number = 15
): [number, number] {
  const R = 6371;
  const angularDistance = distanceKm / R;
  const bearingRad = bearing * Math.PI / 180;

  const latRad = lat * Math.PI / 180;
  const lonRad = lon * Math.PI / 180;

  const endLat = Math.asin(
    Math.sin(latRad) * Math.cos(angularDistance) +
    Math.cos(latRad) * Math.sin(angularDistance) * Math.cos(bearingRad)
  );

  const endLon = lonRad + Math.atan2(
    Math.sin(bearingRad) * Math.sin(angularDistance) * Math.cos(latRad),
    Math.cos(angularDistance) - Math.sin(latRad) * Math.sin(endLat)
  );

  return [
    endLat * 180 / Math.PI,
    endLon * 180 / Math.PI,
  ];
}

interface AircraftMapProps {
  aircraft: Aircraft[];
  history: Record<string, AircraftPosition[]>;
  selectedHex: string | null;
  onSelect: (hex: string) => void;
  flightRoute: FlightRoute | null;
  pin: Pin | null;
  externalStatus: ExternalStatus | null;
  onPinChange: (pin: Pin | null) => void;
}

export default function AircraftMap({
  aircraft,
  history,
  selectedHex,
  onSelect,
  flightRoute,
  pin,
  externalStatus,
  onPinChange,
}: AircraftMapProps) {
  const [placingPin, setPlacingPin] = useState(false);
  const [showTrails, setShowTrails] = useState(true);
  const [trailColor, setTrailColor] = useState("#38bdf8");

  const origin = flightRoute?.origin;
  const destination = flightRoute?.destination;

  const hasOrigin =
    origin?.latitude != null &&
    origin?.longitude != null;

  const hasDestination =
    destination?.latitude != null &&
    destination?.longitude != null;

  // Find the currently selected aircraft
  const selectedPlane =
    aircraft.find((plane) => plane.hex === selectedHex) ?? null;

  const selectedPosition: [number, number] | null =
    selectedPlane?.lat != null && selectedPlane?.lon != null
      ? [selectedPlane.lat, selectedPlane.lon]
      : null;

  // Paths start at the aircraft, so they stay continuous across the antimeridian
  const path = (airport: Airport | undefined): [number, number][] | null =>
    selectedPosition && airport?.latitude != null && airport.longitude != null
      ? greatCircle(selectedPosition, [airport.latitude, airport.longitude])
      : null;

  const originPath = path(origin);
  const destinationPath = path(destination);

  // The airport marker goes where its path ends
  const originPosition: [number, number] | null =
    originPath?.at(-1) ??
    (hasOrigin ? [origin.latitude!, origin.longitude!] : null);

  const destinationPosition: [number, number] | null =
    destinationPath?.at(-1) ??
    (hasDestination ? [destination.latitude!, destination.longitude!] : null);

  const doubtful = isRouteDoubtful(selectedPlane, flightRoute);

  return (
    <div className="map-container">

      {pin && externalStatus && (
        <PinStatus
          status={externalStatus}
          planes={aircraft.filter((plane) => plane.source !== "local").length}
        />
      )}

      {/* Map controls */}
      <div className="map-controls">
        <button type="button" onClick={() => setPlacingPin(!placingPin)}>
          {placingPin ? "Click the map… (cancel)" : pin ? "Move adsb.lol pin" : "Add adsb.lol pin"}
        </button>

        {pin && (
          <button
            type="button"
            onClick={() => {
              setPlacingPin(false);
              onPinChange(null);
            }}
          >
            Remove pin
          </button>
        )}

        <a href="/airport.html" target="_blank">
          Airports ↗
        </a>

        <label>
          <input
            type="checkbox"
            checked={showTrails}
            onChange={(e) => setShowTrails(e.target.checked)}
          />
          Show aircraft trails
        </label>

        <label>
          Trail colour:
          <input
            type="color"
            value={trailColor}
            onChange={(e) => setTrailColor(e.target.value)}
          />
        </label>
      </div>

      <MapContainer
        center={[39.5, -8]}
        zoom={5}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap | adsb.lol (ODbL)"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <PinPlacer
          active={placingPin}
          onPlace={(next) => {
            onPinChange(next);
            setPlacingPin(false);
          }}
        />

        {pin && (
          <>
            <Marker position={[pin.lat, pin.lon]} icon={pinIcon} />
            <Circle
              center={[pin.lat, pin.lon]}
              radius={PIN_RADIUS_METERS}
              interactive={false}
              pathOptions={{ color: "#f59e0b", weight: 1, fillOpacity: 0.04 }}
            />
          </>
        )}

        {/* Origin airport */}
        {originPosition && (
          <Marker
            position={originPosition}
            icon={airportIcon}
          >
            <AirportPopup
              title="Origin Airport"
              airport={origin}
            />
          </Marker>
        )}

        {/* Destination airport */}
        {destinationPosition && (
          <Marker
            position={destinationPosition}
            icon={airportIcon}
          >
            <AirportPopup
              title="Destination Airport"
              airport={destination}
            />
          </Marker>
        )}

        {/* Flight route: origin -> aircraft, along the great circle */}
        {originPath && (
          <Polyline
            positions={originPath}
            pathOptions={{
              color: "#22c55e",
              weight: 2,
              opacity: doubtful ? 0.35 : 0.8,
              dashArray: "8, 8",
            }}
          />
        )}

        {/* Flight route: aircraft -> destination */}
        {destinationPath && (
          <Polyline
            positions={destinationPath}
            pathOptions={{
              color: "#38bdf8",
              weight: 2,
              opacity: doubtful ? 0.35 : 0.8,
              dashArray: "8, 8",
            }}
          />
        )}

        {/* Aircraft */}
        {aircraft.map((plane) => {
          if (plane.lat == null || plane.lon == null) return null;

          const color = getAircraftColor(plane.vert_rate);

          const position: [number, number] = [
            plane.lat,
            plane.lon,
          ];

          const endpoint =
            plane.track != null
              ? getDirectionEndpoint(
                  plane.lat,
                  plane.lon,
                  plane.track
                )
              : null;

          const trail = history[plane.hex] ?? [];

          return (
            <Fragment key={plane.hex}>

              {/* Historical aircraft trail */}
              {showTrails && trail.length > 1 && (
                <Polyline
                  positions={trail.map(
                    (point): [number, number] => [
                      point.lat,
                      point.lon,
                    ]
                  )}
                  pathOptions={{
                    color: selectedHex === plane.hex
                      ? "#facc15"
                      : trailColor,
                    weight: selectedHex === plane.hex ? 4 : 2,
                    opacity: 0.8,
                  }}
                />
              )}

              {/* Current direction indicator */}
              {endpoint && (
                <Polyline
                  positions={[position, endpoint]}
                  pathOptions={{
                    color,
                    weight: 2,
                    opacity: 0.75,
                    dashArray: "5, 5",
                  }}
                />
              )}

              {/* Current aircraft position */}
              <Marker
                position={position}
                icon={createAircraftIcon(plane)}
                eventHandlers={{
                  click: () => {
                    if (!placingPin) return onSelect(plane.hex);
                    const [lat, lon] = position;
                    onPinChange({ lat, lon });
                    setPlacingPin(false);
                  },
                }}
              >
                <Popup>
                  <div className="aircraft-popup">
                    <strong>{plane.flight || plane.hex}</strong>

                    <div>
                      ICAO: {plane.hex.toUpperCase()}
                    </div>

                    <hr />

                    <strong>Live data</strong>

                    <div>Altitude: {plane.altitude?.toLocaleString() ?? "N/A"} ft</div>
                    <div>Speed: {plane.speed ?? "N/A"} kt</div>
                    <div>Heading: {plane.track ?? "N/A"}°</div>
                    <div>Vertical rate: {plane.vert_rate ?? "N/A"} ft/min</div>
                    <div>Squawk: {plane.squawk ?? "N/A"}</div>
                    <div>Category: {plane.category ?? "N/A"}</div>
                  </div>
                </Popup>

              </Marker>
            </Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
}
