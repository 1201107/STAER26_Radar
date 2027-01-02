import codes from "../data/emergency-codes.json";
import type { Aircraft } from "../types/aircraft";

const CODES: Record<string, string> = codes;

// The meaning of an emergency transponder code, or null for any other
export const emergency = (plane: Aircraft) => CODES[plane.squawk ?? ""] ?? null;
