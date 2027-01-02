import { useState } from "react";
import { PERFORMANCE } from "../aircraft-page/tech";
import { SPECS } from "../aircraft-page/specs";
import type { Runway } from "../services/airports";
import { lengthMetres } from "./conditions";

const CODES = Object.keys(SPECS).filter((c) => PERFORMANCE[c]?.takeoff || PERFORMANCE[c]?.landing);

// Compares the book distances of an aircraft with the runways
export default function RunwayFit({ runways, initial }: { runways: Runway[]; initial: string }) {
  const [code, setCode] = useState(CODES.includes(initial) ? initial : "");
  const figures = code ? PERFORMANCE[code] : null;

  const verdict = (length: number, needed?: number) => {
    if (!needed) return "—";
    const margin = length - needed;
    return margin >= 0 ? `Enough (+${margin} m)` : `Shorter by ${-margin} m`;
  };

  return (
    <section>
      <h2>Is the runway long enough?</h2>
      <label>
        Aircraft{" "}
        <select value={code} onChange={(e) => setCode(e.target.value)}>
          <option value="">Choose…</option>
          {CODES.map((c) => <option key={c} value={c}>{SPECS[c].name}</option>)}
        </select>
      </label>
      {initial && !CODES.includes(initial) && (
        <p className="note">There are no take-off or landing figures for {initial}.</p>
      )}
      {figures && (
        <>
          <table className="list">
            <thead>
              <tr>
                <th>Runway</th>
                <th>Take-off{figures.takeoff ? ` (${figures.takeoff} m)` : ""}</th>
                <th>Landing{figures.landing ? ` (${figures.landing} m)` : ""}</th>
              </tr>
            </thead>
            <tbody>
              {runways.filter((r) => !r.closed).map((runway, i) => {
                const length = lengthMetres(runway);
                return (
                  <tr key={i}>
                    <td>{runway.ends[0].ident}/{runway.ends[1].ident}</td>
                    <td>{length ? verdict(length, figures.takeoff) : "—"}</td>
                    <td>{length ? verdict(length, figures.landing) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="note">
            Indication only, not for flight planning. The book distances assume sea level and
            standard temperature (take-off at maximum weight). Height, heat, weight, wind,
            slope, wet surfaces and displaced thresholds change what is really needed.
          </p>
        </>
      )}
    </section>
  );
}
