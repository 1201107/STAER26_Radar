import type { AirportData, Metar } from "../services/airports";

const SIZE = 600;

// Runways to scale, north up
export default function RunwayDiagram({
  airport,
  metar,
  active,
}: {
  airport: AirportData;
  metar: Metar | null;
  active: string[];
}) {
  const scale = Math.cos((airport.lat * Math.PI) / 180) * 111_320;
  const metres = (lat: number, lon: number) => [
    // the remainder keeps airports on the antimeridian together
    ((((lon - airport.lon + 540) % 360) - 180) * scale),
    -(lat - airport.lat) * 111_320,
  ];
  const runways = airport.runways
    .filter((r) => !r.closed && r.ends.every((e) => e.lat !== null && e.lon !== null))
    .map((r) => ({
      width: (r.width ?? 100) * 0.3048,
      ends: r.ends.map((e) => ({ ident: e.ident, at: metres(e.lat!, e.lon!) })),
    }));

  if (!runways.length) return <p className="note">No runway positions for this airport.</p>;

  const points = runways.flatMap((r) => r.ends.map((e) => e.at));
  const range = (axis: number) => {
    const values = points.map((p) => p[axis]);
    return [Math.min(...values), Math.max(...values)];
  };
  const [minX, maxX] = range(0);
  const [minY, maxY] = range(1);
  const span = Math.max(maxX - minX, maxY - minY) * 1.3;
  const left = (minX + maxX) / 2 - span / 2;
  const top = (minY + maxY) / 2 - span / 2;
  const x = (v: number) => ((v - left) / span) * SIZE;
  const y = (v: number) => ((v - top) / span) * SIZE;
  const bar = span > 5000 ? 1000 : 500;

  return (
    <svg className="diagram" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="Runway diagram">
      {runways.map((runway, i) => {
        const [a, b] = runway.ends;
        const length = Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]) || 1;
        return (
          <g key={i}>
            <line
              x1={x(a.at[0])} y1={y(a.at[1])} x2={x(b.at[0])} y2={y(b.at[1])}
              stroke="#94a3b8"
              strokeWidth={Math.max(6, (runway.width / span) * SIZE)}
            />
            {runway.ends.map((end, k) => {
              // Label just beyond its own end of the runway
              const other = runway.ends[1 - k];
              const ux = (end.at[0] - other.at[0]) / length;
              const uy = (end.at[1] - other.at[1]) / length;
              return (
                <text
                  key={k}
                  x={x(end.at[0]) + ux * 22}
                  y={y(end.at[1]) + uy * 22}
                  className={active.includes(end.ident) ? "active" : ""}
                >
                  {end.ident}
                </text>
              );
            })}
          </g>
        );
      })}

      <text x={SIZE - 30} y={24}>N ↑</text>
      <line x1={20} y1={SIZE - 20} x2={20 + (bar / span) * SIZE} y2={SIZE - 20} stroke="#e2e8f0" strokeWidth={3} />
      <text x={20 + (bar / span) * SIZE / 2} y={SIZE - 34}>{bar} m</text>

      {metar && typeof metar.wdir === "number" && !!metar.wspd && (
        <g transform={`translate(44 48) rotate(${metar.wdir + 180})`}>
          {/* points where the wind blows to */}
          <path d="M0,-30 L11,-8 L4,-8 L4,30 L-4,30 L-4,-8 L-11,-8 Z" fill="#38bdf8" />
        </g>
      )}
    </svg>
  );
}
