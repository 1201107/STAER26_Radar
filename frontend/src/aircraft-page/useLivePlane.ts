import { useEffect, useState } from "react";
import { openLiveFeed, type LiveFeed } from "../services/liveFeed";
import type { Aircraft } from "../types/aircraft";

// The latest data of one aircraft, as received by the map tab
export function useLivePlane(hex: string | null) {
  const [plane, setPlane] = useState<Aircraft | null>(null);
  const [status, setStatus] = useState("Waiting for the map tab…");

  useEffect(() => {
    const feed = hex ? openLiveFeed() : null;
    if (!feed) return;
    let timer = 0;
    feed.onmessage = (event: MessageEvent<LiveFeed>) => {
      const found = event.data.find((a) => a.hex === hex) ?? null;
      setPlane(found);
      setStatus(found ? "" : "This aircraft is not being received right now.");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setPlane(null);
        setStatus("No updates. Keep the map tab open.");
      }, 20000);
    };
    return () => {
      window.clearTimeout(timer);
      feed.close();
    };
  }, [hex]);

  return { plane, status };
}
