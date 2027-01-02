
import EmergencyBanner from "./components/EmergencyBanner";
import { emergency } from "./services/emergency";
import { useHiddenFor } from "./services/useHiddenFor";
import { useEffect, useRef, useState } from "react";

import AircraftMap from "./components/AircraftMap";
import AircraftList from "./components/AircraftList";
import AircraftDetails from "./components/AircraftDetails";
import AircraftFilters from "./components/AircraftFilters";
import { NO_FILTERS, applyFilters } from "./services/filters";
import { openLiveFeed } from "./services/liveFeed";

import type {
  Aircraft,
  AircraftMetadata,
  AircraftPosition,
  AircraftSnapshot,
  FlightRoute,
  Pin,
  ExternalStatus,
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

  const [externalStatus, setExternalStatus] = useState<ExternalStatus | null>(null);
  const connection = useRef<ReturnType<typeof connectAircraft> | null>(null);
  const [pin, setPin] = useState<Pin | null>(null);

  // A tab left in the background for a while stops using adsb.lol requests
  const paused = useHiddenFor(5 * 60_000);

  useEffect(() => {
    connection.current?.setPin(paused ? null : pin);
  }, [pin, paused]);

  useEffect(() => {
    const live = connectAircraft(
      (snapshot: AircraftSnapshot) => {
        setAircraft(snapshot.aircraft);
        setLastUpdated(snapshot.last_updated);
        setHistory(snapshot.history ?? {});
        setExternalStatus(snapshot.external_status);
      },
      setConnected
    );

    connection.current = live;

    return live.close;
  }, []);

  const feed = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    feed.current = openLiveFeed();
    return () => feed.current?.close();
  }, []);
  useEffect(() => {
    feed.current?.postMessage(aircraft);
  }, [aircraft]);

  const [filters, setFilters] = useState(NO_FILTERS);
  // Filters never hide an aircraft in an emergency
  const matching = new Set(applyFilters(aircraft, filters));
  const visible = aircraft.filter((plane) => matching.has(plane) || emergency(plane));
  const withoutPosition = aircraft.filter(
    (plane) => plane.lat == null || plane.lon == null
  ).length;

  const selectedAircraft =
    aircraft.find((plane) => plane.hex === selectedHex) ?? null;

  useEffect(() => {
    if (!selectedAircraft) {
      setMetadata(null);
      setFlight(null);
      setDetailsError(null);
      setLoading(false);
      return;
    }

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
            <span>
              {visible.length !== aircraft.length && `${visible.length} shown of `}
              {aircraft.length} detected ·{" "}
              {aircraft.filter((plane) => plane.source !== "adsblol").length} local ·{" "}
              {aircraft.filter((plane) => plane.source === "both").length} in both
              {withoutPosition > 0 && ` · ${withoutPosition} without position`}
            </span>
          </div>

          <AircraftFilters
            aircraft={aircraft}
            filters={filters}
            onChange={setFilters}
          />

          <AircraftList
            aircraft={visible}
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

          <EmergencyBanner aircraft={aircraft} onSelect={setSelectedHex} />

          <AircraftMap
            aircraft={visible}
            history={history}
            selectedHex={selectedHex}
            onSelect={setSelectedHex}
            flightRoute={flight}
            pin={pin}
            externalStatus={externalStatus}
            onPinChange={setPin}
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
