import type { Aircraft } from "../types/aircraft";

interface Props {
  plane: Aircraft | null;
  status: string;
  ceiling?: number;
  cruise: string;
}

// Speed of sound at cruise altitude, in knots
const SOUND = 575;

export default function LivePanel({ plane, status, ceiling, cruise }: Props) {
  const mach = /Mach ([\d.]+)/.exec(cruise)?.[1];
  const altitude = typeof plane?.altitude === "number" ? plane.altitude : null;

  return (
    <section>
      <h2>Right now</h2>
      {!plane ? (
        <p className="note">{status}</p>
      ) : (
        <table>
          <tbody>
            <tr>
              <th>Altitude</th>
              <td>
                {altitude === null ? "—" : `${altitude.toLocaleString()} ft`}
                {altitude !== null && ceiling && (
                  <>
                    {" "}
                    of {ceiling.toLocaleString()} ft ceiling
                    <meter min={0} max={ceiling} value={altitude} />
                  </>
                )}
              </td>
            </tr>
            <tr>
              <th>Ground speed</th>
              <td>
                {plane.speed === null ? "—" : `${Math.round(plane.speed)} kt`}
                {mach &&
                  ` (typical cruise Mach ${mach}, about ${Math.round(Number(mach) * SOUND)} kt through the air; wind changes ground speed)`}
              </td>
            </tr>
            <tr>
              <th>Vertical rate</th>
              <td>{plane.vert_rate === null ? "—" : `${plane.vert_rate} ft/min`}</td>
            </tr>
          </tbody>
        </table>
      )}
    </section>
  );
}
