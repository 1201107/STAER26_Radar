import { useEffect, useState } from "react";
import { openLiveFeed, type LiveFeed } from "../services/liveFeed";

// Everything the map tab is receiving, or null when nothing arrives
export function useLiveTraffic() {
  const [aircraft, setAircraft] = useState<LiveFeed | null>(null);

  useEffect(() => {
    const feed = openLiveFeed();
    if (!feed) return;
    let timer = 0;
    feed.onmessage = (event: MessageEvent<LiveFeed>) => {
      setAircraft(event.data);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAircraft(null), 20000);
    };
    return () => {
      window.clearTimeout(timer);
      feed.close();
    };
  }, []);

  return aircraft;
}
