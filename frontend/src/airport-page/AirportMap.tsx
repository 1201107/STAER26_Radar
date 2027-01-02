import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { AirportData } from "../services/airports";
import type { LiveFeed } from "../services/liveFeed";
import { distanceKm } from "../services/geo";

const SHOWN_KM = 40;

// Street map of the airport with its runways and the aircraft around it
export default function AirportMap({
  airport,
  active,
  aircraft,
}: {
  airport: AirportData;
  active: string[];
  aircraft: LiveFeed | null;
}) {
  const nearby = (aircraft ?? []).filter(
    (p) => p.lat !== null && p.lon !== null && distanceKm([airport.lat, airport.lon], [p.lat, p.lon]) < SHOWN_KM
  );

  return (
    <section>
      <h2>Map and aircraft around</h2>
      <MapContainer key={airport.icao} center={[airport.lat, airport.lon]} zoom={13} className="airport-map">
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {airport.runways.map((runway, i) => {
          const [a, b] = runway.ends;
          if (runway.closed || a.lat === null || a.lon === null || b.lat === null || b.lon === null) return null;
          const inUse = [a.ident, b.ident].some((ident) => active.includes(ident));
          return (
            <Polyline
              key={i}
              positions={[[a.lat, a.lon], [b.lat, b.lon]]}
              pathOptions={{ color: inUse ? "#16a34a" : "#2563eb", weight: 5, opacity: 0.7 }}
            >
              <Tooltip sticky>Runway {a.ident}/{b.ident}</Tooltip>
            </Polyline>
          );
        })}
        {nearby.map((plane) => (
          <CircleMarker
            key={plane.hex}
            center={[plane.lat!, plane.lon!]}
            radius={6}
            pathOptions={{ color: "#b91c1c", fillOpacity: 0.9 }}
          >
            <Tooltip permanent direction="right">
              {plane.flight?.trim() || plane.hex.toUpperCase()}
              {typeof plane.altitude === "number" && ` · ${plane.altitude.toLocaleString()} ft`}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
      <p className="note">
        Zoom out to see aircraft further away (up to {SHOWN_KM} km). Aircraft appear while the map tab is open.
      </p>
    </section>
  );
}
