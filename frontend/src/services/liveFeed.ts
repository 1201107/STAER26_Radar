// The map tab shares what it receives with the technical sheet tabs
import type { Aircraft } from "../types/aircraft";

export const openLiveFeed = () =>
  "BroadcastChannel" in window ? new BroadcastChannel("radar-aircraft") : null;

export type LiveFeed = Aircraft[];
