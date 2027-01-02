import type { AirportData } from "../services/airports";
import { distanceKm } from "../services/geo";
import type { LiveFeed } from "../services/liveFeed";

const NEAR_KM = 40;
const NEAR_FEET = 10_000;

export default function Traffic({ airport, aircraft }: { airport: AirportData; aircraft: LiveFeed | null }) {
  const codes = [airport.iata, airport.icao];
  const ground = airport.elevation ?? 0;

  const rows = (aircraft ?? [])
    .map((plane) => {
      const distance =
        plane.lat === null || plane.lon === null
          ? null
          : distanceKm([airport.lat, airport.lon], [plane.lat, plane.lon]);
      const near =
        distance !== null && distance < NEAR_KM &&
        typeof plane.altitude === "number" && plane.altitude - ground < NEAR_FEET;
      const to = codes.includes(plane.destination?.code ?? "");
      const from = codes.includes(plane.origin?.code ?? "");
      const rate = plane.vert_rate ?? 0;
      let state = "";
      if (near && plane.altitude! - ground < 100) state = "On the ground";
      else if (near && rate < -300) state = "Arriving";
      else if (near && rate > 300) state = "Departing";
      else if (to) state = "Flying here";
      else if (from) state = "Flew from here";
      else if (near) state = "Nearby";
      return { plane, distance, state };
    })
    .filter((row) => row.state)
    .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));

  return (
    <section>
      <h2>Traffic seen by your radar</h2>
      {aircraft === null ? (
        <p className="note">Waiting for the map tab. Keep it open.</p>
      ) : !rows.length ? (
        <p className="note">No aircraft being received is near or linked to this airport.</p>
      ) : (
        <table className="list">
          <thead>
            <tr><th>Flight</th><th>Status</th><th>From → to</th><th>Altitude</th><th>Distance</th></tr>
          </thead>
          <tbody>
            {rows.map(({ plane, distance, state }) => (
              <tr key={plane.hex}>
                <td>{plane.flight?.trim() || plane.hex.toUpperCase()}</td>
                <td>{state}</td>
                <td>{plane.origin?.code ?? "?"} → {plane.destination?.code ?? "?"}</td>
                <td>{typeof plane.altitude === "number" ? `${plane.altitude.toLocaleString()} ft` : "—"}</td>
                <td>{distance === null ? "—" : `${Math.round(distance)} km`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
