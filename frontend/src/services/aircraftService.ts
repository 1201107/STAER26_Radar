import type {
  AircraftSnapshot,
  AircraftMetadata,
  FlightRoute,
  Pin,
} from "../types/aircraft";

export function connectAircraft(
  onUpdate: (snapshot: AircraftSnapshot) => void,
  onStatus: (connected: boolean) => void
) {
  const protocol =
    window.location.protocol === "https:" ? "wss:" : "ws:";

  let socket: WebSocket;
  let retryTimer: number | undefined;
  let delay = 1000;
  let stopped = false;
  let pin: Pin | null = null;

  function sendPin() {
    if (socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(
        { type: "pin", lat: pin?.lat ?? null, lon: pin?.lon ?? null }
      ));
    }
  }

  function open() {
    socket = new WebSocket(
      `${protocol}//${window.location.host}/api/ws/aircraft`
    );

    socket.onopen = () => {
      delay = 1000;
      onStatus(true);
      sendPin(); // also after a reconnection
    };

    socket.onmessage = (event) => {
      try {
        const snapshot: AircraftSnapshot = JSON.parse(event.data);
        onUpdate(snapshot);
      } catch (error) {
        console.error("Invalid WebSocket message:", error);
      }
    };

    socket.onclose = () => {
      if (stopped) return;
      onStatus(false);
      retryTimer = window.setTimeout(open, delay);
      delay = Math.min(delay * 2, 30000);
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
  }

  open();

  return {
    setPin(next: Pin | null) {
      pin = next;
      sendPin();
    },
    close() {
      stopped = true;
      window.clearTimeout(retryTimer);
      socket.close();
    },
  };
}

export async function getAircraftDetails(
  hex: string,
  signal?: AbortSignal
): Promise<AircraftMetadata> {
  const response = await fetch(
    `/api/aircraft/${encodeURIComponent(hex)}/details`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Could not retrieve aircraft details");
  }

  return response.json();
}

export async function getFlightDetails(
  callsign: string,
  signal?: AbortSignal
): Promise<FlightRoute> {
  const response = await fetch(
    `/api/flights/${encodeURIComponent(callsign)}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Could not retrieve flight information");
  }

  return response.json();
}