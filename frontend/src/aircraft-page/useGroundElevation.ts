import { useEffect, useState } from "react";
import { getFlightDetails } from "../services/aircraftService";
import { distanceKm } from "../services/geo";
import type { Aircraft, Airport, FlightRoute } from "../types/aircraft";

const NEAR_KM = 40;

// Elevation in feet of the origin or destination airport, when the aircraft is
// close to it. 0 (sea level) otherwise.
export function useGroundElevation(plane: Aircraft | null) {
  const callsign = plane?.flight?.trim() || null;
  const [found, setFound] = useState<{ callsign: string; route: FlightRoute } | null>(null);

  useEffect(() => {
    if (!callsign) return;
    const controller = new AbortController();
    getFlightDetails(callsign, controller.signal)
      .then((route) => {
        if (route?.origin || route?.destination) setFound({ callsign, route });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [callsign]);

  const lat = plane?.lat;
  const lon = plane?.lon;
  if (!found || found.callsign !== callsign || lat == null || lon == null) return 0;
  const near = [found.route.origin, found.route.destination].find(
    (a): a is Airport =>
      a?.latitude != null &&
      a.longitude != null &&
      distanceKm([lat, lon], [a.latitude, a.longitude]) < NEAR_KM
  );
  return near?.elevation ?? 0;
}
