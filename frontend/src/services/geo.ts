import type { Aircraft, FlightRoute } from "../types/aircraft";

type Point = [number, number]; // latitude, longitude

const RAD = Math.PI / 180;
const EARTH_KM = 6371;

function angle([lat1, lon1]: Point, [lat2, lon2]: Point) {
  const h =
    Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const distanceKm = (a: Point, b: Point) => angle(a, b) * EARTH_KM;

// Points along the shortest path. Longitudes continue past ±180 instead of
// jumping, so the map does not draw a line across the whole world.
export function greatCircle(from: Point, to: Point): Point[] {
  const total = angle(from, to);
  const steps = Math.max(1, Math.ceil((total * EARTH_KM) / 100));
  const vector = ([lat, lon]: Point) => [
    Math.cos(lat * RAD) * Math.cos(lon * RAD),
    Math.cos(lat * RAD) * Math.sin(lon * RAD),
    Math.sin(lat * RAD),
  ];
  const a = vector(from);
  const b = vector(to);
  const points: Point[] = [from];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    let next = to;
    if (i < steps) {
      const wa = Math.sin((1 - t) * total) / Math.sin(total);
      const wb = Math.sin(t * total) / Math.sin(total);
      const [x, y, z] = a.map((value, k) => wa * value + wb * b[k]);
      next = [Math.atan2(z, Math.hypot(x, y)) / RAD, Math.atan2(y, x) / RAD];
    }
    const previous = points[i - 1][1];
    const lon = next[1] + 360 * Math.round((previous - next[1]) / 360);
    points.push([next[0], lon]);
  }
  return points;
}

// True when flying through the current position would add a long detour
export function isRouteDoubtful(plane: Aircraft | null, route: FlightRoute | null) {
  const o = route?.origin;
  const d = route?.destination;
  if (
    plane?.lat == null || plane.lon == null ||
    o?.latitude == null || o.longitude == null ||
    d?.latitude == null || d.longitude == null
  ) {
    return false;
  }
  const origin: Point = [o.latitude, o.longitude];
  const destination: Point = [d.latitude, d.longitude];
  const here: Point = [plane.lat, plane.lon];
  const direct = distanceKm(origin, destination);
  return distanceKm(origin, here) + distanceKm(here, destination) > direct * 1.2 + 200;
}
