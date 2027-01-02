import type { Runway } from "../services/airports";
import { heading, lengthMetres } from "./conditions";

const metres = (feet: number) => Math.round(feet * 0.3048);

export default function RunwayDetails({ runways }: { runways: Runway[] }) {
  const open = runways.filter((r) => !r.closed);
  if (!open.length) return null;

  return (
    <section>
      <h2>Each runway end</h2>
      <table className="list">
        <thead>
          <tr>
            <th>End</th><th>Direction (true)</th><th>Threshold elevation</th>
            <th>Displaced threshold</th><th>Beyond threshold</th><th>Slope</th>
          </tr>
        </thead>
        <tbody>
          {open.flatMap((runway, i) =>
            ([0, 1] as const).map((k) => {
              const end = runway.ends[k];
              const other = runway.ends[1 - k];
              const course = heading(runway, k);
              const length = lengthMetres(runway);
              const slope =
                length && end.elevation !== null && other.elevation !== null
                  ? (metres(other.elevation - end.elevation) / length) * 100
                  : null;
              return (
                <tr key={`${i}-${k}`}>
                  <td>{end.ident}</td>
                  <td>{course === null ? "—" : `${Math.round(course)}°`}</td>
                  <td>{end.elevation === null ? "—" : `${end.elevation.toLocaleString()} ft`}</td>
                  <td>{end.displaced ? `${metres(end.displaced)} m` : "—"}</td>
                  <td>{length ? `${(length - metres(end.displaced ?? 0)).toLocaleString()} m` : "—"}</td>
                  <td>
                    {slope === null ? "—" : `${Math.abs(slope).toFixed(2)}% ${slope > 0.005 ? "up" : slope < -0.005 ? "down" : ""}`}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      <p className="note">
        "Beyond threshold" is the length minus the displaced threshold. It is not the official
        declared landing distance. A dash means OurAirports has no value.
      </p>
    </section>
  );
}
