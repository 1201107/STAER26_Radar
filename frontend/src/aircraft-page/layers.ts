// Names used by the controls; the drawing code is in systems.ts and view.ts
export const LAYERS = [
  { id: "hydraulic", label: "Hydraulic" },
  { id: "fuel", label: "Fuel" },
  { id: "electric", label: "Electrical" },
  { id: "air", label: "Air and ice" },
] as const;

export type Layer = (typeof LAYERS)[number]["id"];

// Parts only visible in the cutaway view
export const INTERNAL = ["frames", "bulkheads", "spars", "tanks", "trimtank", "cabin", "cargo", "cockpit"];
