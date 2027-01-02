// The data is in src/data/aircraft.json and families.json. Figures are mostly
// from the English Wikipedia article of each family.
// Fields listed in "unverified" were not checked against that article.

import aircraft from "../data/aircraft.json";
import families from "../data/families.json";

export interface Shape {
  sweep: number;
  engines: number;
  mount: "wing" | "rear";
  highWing: boolean;
  tTail: boolean;
  tip: "winglet" | "raked" | "none";
  prop: boolean;
  hump: boolean;
  fuselageHeightRatio: number;
}

export type Part = "wing" | "structure" | "controls" | "engines";

export interface Family {
  name: string;
  source: string;
  notes: Record<Part, string>;
}

export interface Spec {
  code: string;
  name: string;
  family: string;
  length: number; // m
  wingspan: number; // m
  height: number; // m
  wingArea: number; // m2
  fuselageWidth: number; // m
  mtow: number; // tonnes
  seats: string;
  cruise: string;
  range: number; // km
  firstFlight: string;
  shape: Shape;
  unverified: string[];
}

export const FAMILIES = families as Record<string, Family>;

export const SPECS = aircraft as Record<string, Spec>;
