
import type {
  Aircraft,
  AircraftMetadata,
  FlightRoute,
} from "../types/aircraft";
import { isRouteDoubtful } from "../services/geo";
import { airportLink } from "../services/airports";

interface Props {
  aircraft: Aircraft | null;
  metadata: AircraftMetadata | null;
  flight: FlightRoute | null;
  loading: boolean;
  error: string | null;
}

function DataValue({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="data-value">
      <span>{label}</span>
      <strong>{value ?? "N/A"}</strong>
    </div>
  );
}

function AirportCard({
  title,
  airport,
  aircraftType,
}: {
  title: string;
  airport: FlightRoute["origin"];
  aircraftType?: string;
}) {
  const airportCode = airport?.iata_code ?? airport?.icao_code ?? "N/A";

  const location = [
    airport?.municipality,
    airport?.country_name,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="airport-card">
      <div className="airport-card-title">
        <span className="airport-indicator" />
        <span>{title}</span>
      </div>

      {airport ? (
        <>
          <div className="airport-main">
            <h4 className="airport-code">{airportCode}</h4>

            <div className="airport-details">
              <strong className="airport-name">
                {airport.name ?? "Unknown airport"}
              </strong>

              <span className="airport-location">
                {location || "Location unavailable"}
              </span>
            </div>
          </div>

          <div className="airport-footer">
            <span>ICAO</span>
            <strong>{airport.icao_code ?? "N/A"}</strong>
          </div>

          {(airport.icao_code || airport.iata_code) && (
            <a
              className="airport-link"
              href={airportLink(airport.icao_code ?? airport.iata_code!, aircraftType)}
              target="_blank"
            >
              Airport page ↗
            </a>
          )}
        </>
      ) : (
        <p className="muted">Airport information unavailable.</p>
      )}
    </div>
  );
}

export default function AircraftDetails({
  aircraft,
  metadata,
  flight,
  loading,
  error,
}: Props) {
  if (!aircraft) {
    return (
      <section className="details-panel">
        <h2>Aircraft details</h2>
        <p className="muted">
          Select an aircraft from the map or list.
        </p>
      </section>
    );
  }

  const callsign =
    aircraft.flight?.trim() || aircraft.hex.toUpperCase();

  return (
    <section className="details-panel">
      {/* Aircraft heading */}
      <header className="details-header">
        <div className="details-heading-text">
          <h2>{callsign}</h2>
          <p className="muted">
            ICAO address: {aircraft.hex.toUpperCase()}
          </p>
        </div>

        <span className="aircraft-status">LIVE</span>
      </header>

      {/* Live data */}
      <section className="details-section">
        <h3>Live data</h3>

        <div className="data-grid">
          <DataValue
            label="Altitude"
            value={
              aircraft.altitude != null
                ? `${aircraft.altitude.toLocaleString()} ft`
                : null
            }
          />

          <DataValue
            label="Speed"
            value={
              aircraft.speed != null
                ? `${aircraft.speed} kt`
                : null
            }
          />

          <DataValue
            label="Heading"
            value={
              aircraft.track != null
                ? `${aircraft.track}°`
                : null
            }
          />

          <DataValue
            label="Vertical rate"
            value={
              aircraft.vert_rate != null
                ? `${aircraft.vert_rate} ft/min`
                : null
            }
          />

          <DataValue label="Squawk" value={aircraft.squawk} />
          <DataValue label="Category" value={aircraft.category} />
        </div>
      </section>

      {/* Aircraft information */}
      <section className="details-section">
        <h3>Aircraft information</h3>

        {loading && (
          <p className="muted">Loading additional information...</p>
        )}

        {error && <p className="error">{error}</p>}

        {metadata && (
          <>
            {metadata.icao_type && (
              <a
                className="sheet-link"
                href={`/aircraft.html?${new URLSearchParams({
                  type: metadata.icao_type,
                  hex: aircraft.hex,
                })}`}
                target="_blank"
                rel="noreferrer"
              >
                Technical sheet &amp; 3D model ↗
              </a>
            )}

            {(metadata.url_photo_thumbnail || metadata.url_photo) && (
              <img
                className="aircraft-photo"
                src={`/api/aircraft/${encodeURIComponent(aircraft.hex)}/image`}
                alt={metadata.registration ?? "Aircraft"}
                loading="lazy"
              />
            )}

            <div className="data-grid">
              <DataValue
                label="Registration"
                value={metadata.registration}
              />

              <DataValue
                label="Aircraft type"
                value={metadata.type}
              />

              <DataValue
                label="ICAO type"
                value={metadata.icao_type}
              />

              <DataValue
                label="Manufacturer"
                value={metadata.manufacturer}
              />

              <DataValue
                label="Owner"
                value={metadata.registered_owner}
              />

              <DataValue
                label="Country"
                value={metadata.owner_country}
              />
            </div>
          </>
        )}

        {!loading && !metadata && !error && (
          <p className="muted">
            No aircraft information available.
          </p>
        )}
      </section>

      {/* Flight route */}
      <section className="details-section">
        <h3>Flight route</h3>

        {flight ? (
          <>
            <div className="data-grid flight-info">
              <DataValue
                label="Airline"
                value={flight.airline?.name}
              />

              <DataValue
                label="Flight number"
                value={flight.callsign_iata ?? flight.callsign}
              />
            </div>

            {isRouteDoubtful(aircraft, flight) && (
              <p className="route-warning">
                This route may be wrong: the aircraft is far from the path
                between these airports. Routes are matched by callsign only.
              </p>
            )}

            <div className="route-airports">
              <AirportCard
                title="ORIGIN"
                airport={flight.origin}
                aircraftType={metadata?.icao_type}
              />

              <div className="route-connector">
                <div className="route-line" />
                <span>✈</span>
                <div className="route-line" />
              </div>

              <AirportCard
                title="DESTINATION"
                airport={flight.destination}
                aircraftType={metadata?.icao_type}
              />
            </div>
          </>
        ) : (
          <p className="muted">
            {loading
              ? "Loading flight route..."
              : "No flight route information available."}
          </p>
        )}
      </section>
    </section>
  );
}
