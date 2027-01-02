// Technical data, in src/data/performance.json and tech.json. Items with
// "checked": false come from general knowledge and are shown with an asterisk.
import performance from "../data/performance.json";
import tech from "../data/tech.json";

export interface Performance {
  ceiling?: number; // ft
  fuel?: string;
  payload?: number; // tonnes
  takeoff?: number; // m, at maximum take-off weight
  landing?: number; // m
  maxMach?: number;
}

export const PERFORMANCE = performance as Record<string, Performance>;

export interface Item {
  label: string;
  text: string;
  checked: boolean;
}

export interface Tech {
  abreast: number; // seats per row in economy
  centreTank: boolean;
  trimTank: boolean;
  source?: string; // only when different from the family source
  systems: Item[];
  materials: Item[];
}

export const TECH = tech as Record<string, Tech>;
