import { useEffect, useState } from "react";
import {
  airportLink, getAirport, getWeather,
  type AirportData, type Weather,
} from "../services/airports";
import RunwayDiagram from "./RunwayDiagram";
import RunwayFit from "./RunwayFit";
import Traffic from "./Traffic";
import AirportMap from "./AirportMap";
import RunwayDetails from "./RunwayDetails";
import { useLiveTraffic } from "./useLiveTraffic";
import { decodeTaf } from "./taf";
import { humidity, sunTimes } from "./sun";
import words from "../data/weather.json";
import { densityAltitude, describe, heading, lengthMetres, likelyRunways, windOn } from "./conditions";

const SURFACES = words.runwaySurfaces.map((s) => [new RegExp(s.pattern, "i"), s.name] as const);
const surfaceName = (code: string) =>
  SURFACES.find(([pattern]) => pattern.test(code))?.[1] ?? (code || "Unknown");

export default function AirportPage() {
  const query = new URLSearchParams(window.location.search);
  const code = (query.get("code") ?? "").trim().toUpperCase();
  const type = (query.get("type") ?? "").toUpperCase();

  const [airport, setAirport] = useState<AirportData | null>(null);
  const [error, setError] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherError, setWeatherError] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!code) return;
    const controller = new AbortController();
    getAirport(code, controller.signal)
      .then((found) => {
        setAirport(found);
        document.title = `${found.icao} · ${found.name}`;
      })
      .catch((e: Error) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [code]);

  // Reports change every half hour or so; look again every five minutes
  useEffect(() => {
    if (!code) return;
    const controller = new AbortController();
    const load = () => {
      setNow(Date.now());
      getWeather(code, controller.signal)
        .then((found) => {
          setWeather(found);
          setWeatherError(false);
        })
        .catch(() => {
          if (!controller.signal.aborted) setWeatherError(true);
        });
    };
    load();
    const timer = window.setInterval(load, 300_000);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [code]);

  const aircraft = useLiveTraffic();
  const metar = weather?.metar ?? null;
  const sun = airport ? sunTimes(airport.lat, airport.lon, new Date(now)) : null;
  const clock = (date: Date) => date.toISOString().slice(11, 16);
  const active = airport ? likelyRunways(metar, airport.runways) : [];
  const age = metar?.obsTime ? Math.max(0, Math.round((now / 1000 - metar.obsTime) / 60)) : null;
  const density = airport ? densityAltitude(airport.elevation, metar) : null;

  return (
    <main className="sheet">
      <header>
        <h1>{airport?.name ?? (code || "Airport")}</h1>
        {airport && (
          <p>
            {[airport.icao, airport.iata, airport.municipality, airport.country].filter(Boolean).join(" · ")}
            {airport.elevation !== null && ` · elevation ${airport.elevation.toLocaleString()} ft`}
          </p>
        )}
        <a href="/">← Back to the map</a>
        <form action={airportLink("")} className="search">
          <input name="code" placeholder="ICAO or IATA code" aria-label="Airport code" required />
          <button type="submit">Go</button>
        </form>
      </header>

      {error && <p>{error}</p>}
      {!code && <p>Enter an airport code, for example LPPT or OPO.</p>}
      {code && !airport && !error && (
        <p className="note">Loading… the first time, the server downloads the airport data.</p>
      )}

      {airport && (
        <>
          <div className="columns">
            <section>
              <h2>Runways</h2>
              <RunwayDiagram airport={airport} metar={metar} active={active} />
              <p className="note">
                North up, blue arrow shows where the wind blows.
                {active.length > 0 &&
                  ` Highlighted: likely in use (${active.join(", ")}), judging by the wind alone. Airports may prefer other runways.`}
              </p>
            </section>

            <section>
              <h2>Weather now</h2>
              {!metar ? (
                <p className="note">
                  {weatherError ? "Weather is unavailable." : weather ? "No report from this airport." : "Loading…"}
                </p>
              ) : (
                <>
                  <table>
                    <tbody>
                      {describe(metar).map(([label, value]) => (
                        <tr key={label}><th>{label}</th><td>{value}</td></tr>
                      ))}
                      {metar.temp != null && metar.dewp != null && (
                        <tr><th>Relative humidity</th><td>{humidity(metar.temp, metar.dewp)}%</td></tr>
                      )}
                      {density !== null && (
                        <tr><th>Density altitude</th><td>about {density.toLocaleString()} ft</td></tr>
                      )}
                    </tbody>
                  </table>
                  <p className="note">
                    {age !== null && `Observed ${age} min ago. `}
                    {age !== null && age > 120 && "This report is old."}
                  </p>
                  {metar.rawOb && <pre>{metar.rawOb}</pre>}
                </>
              )}
              {weather?.taf && (
                <>
                  <h3>Forecast (TAF), times in UTC</h3>
                  <table>
                    <tbody>
                      {decodeTaf(weather.taf).map((period, i) => (
                        <tr key={i}><th>{period.label}</th><td>{period.parts.join("; ")}</td></tr>
                      ))}
                    </tbody>
                  </table>
                  <pre>{weather.taf}</pre>
                </>
              )}
              {sun && (
                <p>
                  {sun === "day"
                    ? "The sun does not set today."
                    : sun === "night"
                      ? "The sun does not rise today."
                      : `Sunrise ${clock(sun.rise)} UTC · sunset ${clock(sun.set)} UTC`}
                </p>
              )}
            </section>
          </div>

          <section>
            <table className="list">
              <thead>
                <tr><th>Runway</th><th>Size</th><th>Surface</th><th>Wind on each end</th></tr>
              </thead>
              <tbody>
                {airport.runways.map((runway, i) => {
                  const length = lengthMetres(runway);
                  return (
                    <tr key={i}>
                      <td>
                        {runway.ends[0].ident}/{runway.ends[1].ident}
                        {runway.closed && " (closed)"}
                      </td>
                      <td>
                        {length ? `${length.toLocaleString()} m` : "?"}
                        {runway.width ? ` × ${Math.round(runway.width * 0.3048)} m` : ""}
                      </td>
                      <td>{surfaceName(runway.surface)}{runway.lighted && ", lit"}</td>
                      <td>
                        {!runway.closed &&
                          ([0, 1] as const).map((k) => {
                            const wind = windOn(metar, heading(runway, k));
                            return wind && (
                              <div key={k}>
                                {runway.ends[k].ident}: {Math.abs(wind.head)} kt {wind.head < 0 ? "tail" : "head"}
                                wind, {wind.cross} kt cross from the {wind.side}
                              </div>
                            );
                          })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <RunwayDetails runways={airport.runways} />
          <RunwayFit runways={airport.runways} initial={type} />
          <AirportMap airport={airport} active={active} aircraft={aircraft} />
          <Traffic airport={airport} aircraft={aircraft} />

          <section>
            <h2>Nearest alternative airports</h2>
            <table className="list">
              <thead>
                <tr><th>Airport</th><th>Distance</th><th>Longest runway</th></tr>
              </thead>
              <tbody>
                {airport.alternatives.map((other) => (
                  <tr key={other.icao}>
                    <td><a href={airportLink(other.icao, type)}>{other.icao} · {other.name}</a></td>
                    <td>{other.distance} km</td>
                    <td>{other.runway ? `${Math.round(other.runway * 0.3048).toLocaleString()} m` : "?"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="note">By straight-line distance. The list can include military fields.</p>
          </section>

          <div className="columns">
            <section>
              <h2>Frequencies</h2>
              {airport.frequencies.length ? (
                <table>
                  <tbody>
                    {airport.frequencies.map((f, i) => (
                      <tr key={i}><th>{f.description || f.type}</th><td>{f.mhz?.toFixed(3)} MHz</td></tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="note">None listed.</p>
              )}
            </section>
            <section>
              <h2>Navigation aids</h2>
              {airport.navaids.length ? (
                <table>
                  <tbody>
                    {airport.navaids.map((n, i) => (
                      <tr key={i}>
                        <th>{n.ident} · {n.name}</th>
                        <td>
                          {n.type}
                          {n.khz && ` · ${n.khz >= 100_000 ? `${(n.khz / 1000).toFixed(2)} MHz` : `${n.khz} kHz`}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="note">None listed.</p>
              )}
            </section>
          </div>

          <p className="note">
            Airport data: <a href="https://ourairports.com/data/">OurAirports</a> (community maintained).
            Weather: <a href="https://aviationweather.gov">Aviation Weather Center</a>.
            {airport.website && <> · <a href={airport.website} rel="noreferrer">Airport website</a>.</>}
            {airport.wikipedia && <> <a href={airport.wikipedia} rel="noreferrer">Wikipedia</a>.</>}
            {" "}Not for navigation.
          </p>
        </>
      )}
    </main>
  );
}
