import type { Metar, Runway, RunwayEnd } from "../services/airports";
import { distanceKm } from "../services/geo";
import { weatherText } from "./taf";
import words from "../data/weather.json";

const RAD = Math.PI / 180;

// Direction of an end in degrees true: published, else from the coordinates,
// else from the runway number (which is magnetic, so only approximate)
export function heading(runway: Runway, index: 0 | 1): number | null {
  const end = runway.ends[index];
  if (end.heading !== null) return end.heading;
  const other: RunwayEnd = runway.ends[1 - index];
  if (end.lat !== null && end.lon !== null && other.lat !== null && other.lon !== null) {
    const x = (other.lon - end.lon) * Math.cos(end.lat * RAD);
    return (Math.atan2(x, other.lat - end.lat) / RAD + 360) % 360;
  }
  const number = parseInt(end.ident, 10);
  return Number.isNaN(number) ? null : number * 10;
}

export function lengthMetres(runway: Runway) {
  if (runway.length) return Math.round(runway.length * 0.3048);
  const [a, b] = runway.ends;
  if (a.lat === null || a.lon === null || b.lat === null || b.lon === null) return null;
  return Math.round(distanceKm([a.lat, a.lon], [b.lat, b.lon]) * 1000);
}

export interface Wind {
  head: number; // kt, negative is a tailwind
  cross: number;
  side: "left" | "right";
}

export function windOn(metar: Metar | null, course: number | null): Wind | null {
  if (!metar || course === null || typeof metar.wdir !== "number" || !metar.wspd) return null;
  const angle = (metar.wdir - course) * RAD;
  const cross = metar.wspd * Math.sin(angle);
  return {
    head: Math.round(metar.wspd * Math.cos(angle)),
    cross: Math.round(Math.abs(cross)),
    side: cross < 0 ? "left" : "right",
  };
}

// Runway ends with the most headwind. Empty when the wind is too light or variable.
export function likelyRunways(metar: Metar | null, runways: Runway[]) {
  if (!metar || typeof metar.wdir !== "number" || (metar.wspd ?? 0) < 4) return [];
  const ends = runways
    .filter((r) => !r.closed)
    .flatMap((r) =>
      ([0, 1] as const).map((i) => ({ ident: r.ends[i].ident, wind: windOn(metar, heading(r, i)) }))
    )
    .filter((e) => e.wind && e.wind.head > 0);
  const best = Math.max(0, ...ends.map((e) => e.wind!.head));
  return ends.filter((e) => e.wind!.head >= best - 1).map((e) => e.ident);
}

// Height in the standard atmosphere that has the same air density (rule of thumb)
export function densityAltitude(elevation: number | null, metar: Metar | null) {
  if (elevation === null || metar?.altim == null || metar.temp == null) return null;
  const pressure = elevation + (1013.25 - metar.altim) * 27;
  const standard = 15 - (2 * pressure) / 1000;
  return Math.round((pressure + 120 * (metar.temp - standard)) / 100) * 100;
}



const COVER: Record<string, string> = words.cloudCover;
const CATEGORY: Record<string, string> = words.flightCategories;

export function describe(metar: Metar): [string, string][] {
  const rows: [string, string | null][] = [];
  const speed = metar.wspd ?? null;
  const gust = metar.wgst ? `, gusting ${metar.wgst} kt` : "";
  const from = typeof metar.wdir === "number" ? `from ${metar.wdir}°` : "variable";
  rows.push(["Wind", speed === null ? null : speed === 0 ? "Calm" : `${speed} kt ${from}${gust}`]);

  const visibility = parseFloat(String(metar.visib ?? ""));
  rows.push([
    "Visibility",
    Number.isNaN(visibility)
      ? null
      : `${String(metar.visib).includes("+") ? "more than " : ""}${Math.round(visibility * 1.609)} km`,
  ]);
  rows.push([
    "Clouds",
    metar.clouds?.length
      ? metar.clouds
          .map((c) => `${COVER[c.cover] ?? c.cover}${c.base != null ? ` at ${c.base.toLocaleString()} ft` : ""}`)
          .join("; ")
      : null,
  ]);
  rows.push([
    "Weather",
    metar.wxString?.split(" ").map((code) => weatherText(code) ?? code).join(", ") ?? null,
  ]);
  rows.push([
    "Temperature",
    metar.temp == null ? null : `${metar.temp} °C${metar.dewp == null ? "" : ` (dew point ${metar.dewp} °C)`}`,
  ]);
  rows.push(["Pressure (QNH)", metar.altim == null ? null : `${Math.round(metar.altim)} hPa`]);
  rows.push(["Flight category", metar.fltCat ? (CATEGORY[metar.fltCat] ?? metar.fltCat) : null]);
  return rows.filter((row): row is [string, string] => row[1] !== null);
}
