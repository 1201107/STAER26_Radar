// Certified limits from the EASA type certificate data sheets, in
// src/data/certified.json
import data from "../data/certified.json";

export interface Certified {
  ceiling?: number; // ft, maximum operating altitude
  mmo?: number;
  fuel?: string; // usable
  seats?: number; // maximum passengers
  source: string;
}

export const CERTIFIED = data as Record<string, Certified>;
