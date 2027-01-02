// Stage counts per engine, in src/data/engine-stages.json. "checked: false"
// marks counts from general knowledge; the others come from the engine source.
import data from "../data/engine-stages.json";

export interface Stages {
  geared?: boolean;
  turboprop?: boolean;
  lpc: number; // low pressure compressor (booster) behind the fan
  ipc?: number; // only in three spool engines
  hpc: number;
  hpt: number;
  ipt?: number;
  lpt: number;
  checked: boolean;
}

export const STAGES = data as Record<string, Stages>;
