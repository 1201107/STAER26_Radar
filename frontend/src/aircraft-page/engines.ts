// The data is in src/data/engines.json, from the English Wikipedia article of
// each engine. Engines without figures are listed by name only.
import data from "../data/engines.json";

export interface Engine {
  name: string;
  source?: string;
  facts: [string, string][];
}

const catalogue = data.engines as unknown as Record<string, Omit<Engine, "name">>;

export const ENGINES: Record<string, Engine[]> = Object.fromEntries(
  Object.entries(data.byAircraft).map(([code, names]) => [
    code,
    names.map((name) => ({ name, ...catalogue[name] })),
  ])
);
