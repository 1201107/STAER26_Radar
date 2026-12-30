import type { Aircraft } from "../types/aircraft";

export const FILTER_LABELS = {
  airline: "Airline",
  country: "Country of registration",
  classification: "Classification",
  origin: "Origin airport",
  destination: "Destination airport",
} as const;

export type FilterKey = keyof typeof FILTER_LABELS;
export type Filters = Record<FilterKey, string>;

export const NO_FILTERS: Filters = {
  airline: "",
  country: "",
  classification: "",
  origin: "",
  destination: "",
};

// ADS-B emitter categories
const CATEGORIES: Record<string, string> = {
  A1: "Light",
  A2: "Small",
  A3: "Large",
  A4: "Large (high vortex)",
  A5: "Heavy",
  A6: "High performance",
  A7: "Helicopter",
  B1: "Glider",
  B2: "Balloon",
  B4: "Ultralight",
  B6: "Drone",
  C1: "Ground vehicle",
  C2: "Ground vehicle",
};

function valuesOf(plane: Aircraft, key: FilterKey): string[] {
  if (key === "classification") {
    const category = CATEGORIES[plane.category ?? ""] ?? "Unknown";
    return plane.military ? [category, "Military"] : [category];
  }

  if (key === "origin" || key === "destination") {
    const airport = plane[key];
    return airport ? [`${airport.code} - ${airport.name}`] : [];
  }

  const value = plane[key];
  return value ? [value] : [];
}

function matches(plane: Aircraft, filters: Filters, ignore?: FilterKey) {
  return (Object.keys(filters) as FilterKey[]).every(
    (key) =>
      key === ignore ||
      !filters[key] ||
      valuesOf(plane, key).includes(filters[key])
  );
}

export function applyFilters(aircraft: Aircraft[], filters: Filters) {
  return aircraft.filter((plane) => matches(plane, filters));
}

// Choices for one filter, counted with the other filters applied
export function filterOptions(
  aircraft: Aircraft[],
  filters: Filters,
  key: FilterKey
): [string, number][] {
  const counts = new Map<string, number>();

  for (const plane of aircraft) {
    if (!matches(plane, filters, key)) continue;
    for (const value of valuesOf(plane, key)) {
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }

  // Keep the current choice listed even when nothing matches it now
  if (filters[key] && !counts.has(filters[key])) {
    counts.set(filters[key], 0);
  }

  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}
