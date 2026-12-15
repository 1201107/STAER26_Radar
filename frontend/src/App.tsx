
import { useEffect, useState } from "react";

import AircraftMap from "./components/AircraftMap";
import AircraftList from "./components/AircraftList";
import AircraftDetails from "./components/AircraftDetails";

import type {
  Aircraft,
  AircraftMetadata,
  AircraftPosition,
  AircraftSnapshot,
  FlightRoute,
} from "./types/aircraft";

import {
  connectAircraft,
  getAircraftDetails,
  getFlightDetails,
} from "./services/aircraftService";

import "./App.css";

export default function App() {
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);

  const [selectedHex, setSelectedHex] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<AircraftMetadata | null>(null);
  const [flight, setFlight] = useState<FlightRoute | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [history, setHistory] = useState<Record<string, AircraftPosition[]>>({});

  // Connect to the live aircraft WebSocket.
  useEffect(() => {
    const socket = connectAircraft(
      (snapshot: AircraftSnapshot) => {
        setAircraft(snapshot.aircraft);
        setLastUpdated(snapshot.last_updated);
        setHistory(snapshot.history ?? {});
      },
      setConnected
    );

    return () => socket.close();
  }, []);

  // Find the selected aircraft in the latest live data.
  const selectedAircraft =
    aircraft.find((plane) => plane.hex === selectedHex) ?? null;

  // Retrieve additional information only when the selection changes.
  useEffect(() => {
    if (!selectedAircraft) {
      setMetadata(null);
      setFlight(null);
      setDetailsError(null);
      setLoading(false);
      return;
    }

    // Store the aircraft after the null check.
    const aircraftToLoad = selectedAircraft;
    const controller = new AbortController();

    async function loadDetails() {
      setLoading(true);
      setMetadata(null);
      setFlight(null);
      setDetailsError(null);

      const results = await Promise.allSettled([
        getAircraftDetails(aircraftToLoad.hex, controller.signal),
        aircraftToLoad.flight?.trim()
          ? getFlightDetails(
              aircraftToLoad.flight.trim(),
              controller.signal
            )
          : Promise.resolve(null),
      ] as const);

      if (controller.signal.aborted) return;

      if (results[0].status === "fulfilled") {
        setMetadata(results[0].value);
      } else {
        setDetailsError("Could not load aircraft information.");
      }

      if (results[1].status === "fulfilled") {
        setFlight(results[1].value);
      } else {
        setDetailsError((current) =>
          current
            ? `${current} Flight route unavailable.`
            : "Flight route unavailable."
        );
      }

      setLoading(false);
    }

    loadDetails();

    return () => controller.abort();
  }, [selectedAircraft?.hex, selectedAircraft?.flight]);

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <h1>Aircraft Monitoring System</h1>
        </div>

        <div className="connection-status">
          <span className={connected ? "status-dot online" : "status-dot"} />
          {connected ? "LIVE DATA" : "DISCONNECTED"}
        </div>
      </header>

      <section className="dashboard">
        <aside className="sidebar">
          <div className="panel-heading">
            <h2>Aircraft</h2>
            <span>{aircraft.length} detected</span>
          </div>

          <AircraftList
            aircraft={aircraft}
            selectedHex={selectedHex}
            onSelect={setSelectedHex}
          />
        </aside>

        <section className="map-section">
          <div className="map-heading">
            <h2>Live air traffic</h2>
            <span>
              {lastUpdated
                ? `Updated ${new Date(lastUpdated).toLocaleTimeString()}`
                : "Waiting for data..."}
            </span>
          </div>

          <AircraftMap
            aircraft={aircraft}
            history={history}
            selectedHex={selectedHex}
            onSelect={setSelectedHex}
            flightRoute={flight}
          />
        </section>

        <aside className="details-sidebar">
          <AircraftDetails
            aircraft={selectedAircraft}
            metadata={metadata}
            flight={flight}
            loading={loading}
            error={detailsError}
          />
        </aside>
      </section>
    </main>
  );
}
