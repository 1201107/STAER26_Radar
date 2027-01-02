// Component descriptions, in src/data/components.json. Frequencies are the
// standard aviation bands. Positions and fitted equipment vary between types
// and operators.
import data from "../data/components.json";
import type { Part } from "./specs";

export type Group =
  | "Propulsion" | "Antennas" | "Sensors" | "Systems" | "Airframe" | "Inside" | "Layers";

export interface Component {
  id: string;
  group: Group;
  name: string;
  summary: string;
  facts: [string, string][];
  note?: Part; // family engineering note to show with it
}

export const GROUPS = data.groups as Group[];

export const COMPONENTS = data.components as unknown as Component[];

const OVERRIDES = data.overrides as unknown as { family: string; component: Component }[];

// Some families work differently and replace the generic description
export function componentFor(component: Component, family: string): Component {
  return (
    OVERRIDES.find((o) => o.family === family && o.component.id === component.id)?.component ??
    component
  );
}
