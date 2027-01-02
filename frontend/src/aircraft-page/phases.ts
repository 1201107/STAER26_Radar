// Flight phases: no 3D code here, so the page loads without it
import phases from "../data/flight-phases.json";

// Labels, texts and positions are in src/data/flight-phases.json
export const PHASES = phases;

export type Phase = keyof typeof PHASES;

// Rough guess from the live data; altitude is above sea level, not the ground
export function guessPhase(msl: number | null, rate: number | null, ground = 0): Phase {
  if (msl === null) return "cruise";
  // Height above the nearby airport, when one is known
  const altitude = msl - ground;
  if (altitude <= 100) return "parked";
  const vertical = rate ?? 0;
  if (vertical > 300) return altitude < 3000 ? "takeoff" : altitude < 12000 ? "climb" : "cruise";
  if (vertical < -300) return altitude < 2500 ? "landing" : altitude < 12000 ? "approach" : "cruise";
  return altitude < 3000 ? "approach" : "cruise";
}
