import { lazy, useCallback, useEffect, useState } from "react";
import { FAMILIES, SPECS, type Spec } from "./specs";
import { COMPONENTS, GROUPS, componentFor, type Component } from "./components";
import { ENGINES } from "./engines";
import ComponentPanel from "./ComponentPanel";
import LivePanel from "./LivePanel";
import { useLivePlane } from "./useLivePlane";
import { useGroundElevation } from "./useGroundElevation";
import { CERTIFIED } from "./certified";
import { PHASES, guessPhase, type Phase } from "./phases";
import { INTERNAL, LAYERS, type Layer } from "./layers";
import TechSections from "./TechSections";
import { PERFORMANCE, TECH } from "./tech";
import { getAircraftDetails } from "../services/aircraftService";
import type { AircraftMetadata } from "../types/aircraft";
import Load3D from "./Load3D";

// three.js is large: fetched only when a model is going to be shown
const ModelViewer = lazy(() => import("./ModelViewer"));
const EngineViewer = lazy(() => import("./EngineViewer"));

function performanceRows(spec: Spec): [string, string, string][] {
  const p = performanceOf(spec);
  const c = CERTIFIED[spec.code];
  const easa = (value: unknown) => (value ? " (EASA)" : "");
  const found: [string, string, string | undefined][] = [
    ["ceiling", "Maximum altitude", p.ceiling ? `${p.ceiling.toLocaleString()} ft${easa(c?.ceiling)}` : undefined],
    ["maxMach", "Maximum speed", p.maxMach ? `Mach ${p.maxMach}${easa(c?.mmo)}` : undefined],
    ["fuel", "Fuel capacity", p.fuel ? `${p.fuel}${easa(c?.fuel)}` : undefined],
    ["certifiedSeats", "Certified passenger limit", c?.seats ? `${c.seats} (EASA)` : undefined],
    ["payload", "Max. payload", p.payload ? `${p.payload} t` : undefined],
    ["takeoff", "Take-off distance", p.takeoff ? `${p.takeoff.toLocaleString()} m` : undefined],
    ["landing", "Landing distance", p.landing ? `${p.landing.toLocaleString()} m` : undefined],
  ];
  return found.filter((row): row is [string, string, string] => !!row[2]);
}

// Certified limits take precedence over the encyclopaedia figures
function performanceOf(spec: Spec) {
  const base = PERFORMANCE[spec.code] ?? {};
  const c = CERTIFIED[spec.code];
  return {
    ...base,
    ceiling: c?.ceiling ?? base.ceiling,
    maxMach: c?.mmo ?? base.maxMach,
    fuel: c?.fuel ?? base.fuel,
  };
}

// Adds the figures of this model to the generic component texts
function withFigures(component: Component, spec: Spec): Component {
  const p = performanceOf(spec);
  const extra: [string, string | undefined][] = {
    tanks: [["Capacity of this model", p.fuel]],
    cargo: [["Max. payload", p.payload ? `${p.payload} t` : undefined]],
    cabin: [["Seats", spec.seats], ["Abreast in economy", String(TECH[spec.family].abreast)]],
  }[component.id] as [string, string | undefined][] ?? [];
  const facts = extra.filter((f): f is [string, string] => !!f[1]);
  return { ...component, facts: [...component.facts, ...facts] };
}

function rows(spec: Spec): [string, string, string][] {
  return [
    ["length", "Length", `${spec.length} m`],
    ["wingspan", "Wingspan", `${spec.wingspan} m`],
    ["height", "Height", `${spec.height} m`],
    ["wingArea", "Wing area", `${spec.wingArea} m²`],
    ["fuselageWidth", "Fuselage width", `${spec.fuselageWidth} m`],
    ["mtow", "Max. take-off weight", `${spec.mtow} t`],
    ["seats", "Seats", spec.seats],
    ["cruise", "Cruise", spec.cruise],
    ["range", "Range", `${spec.range.toLocaleString()} km`],
    ["firstFlight", "First flight", spec.firstFlight],
    ...performanceRows(spec),
  ];
}

export default function AircraftPage() {
  const query = new URLSearchParams(window.location.search);
  const hex = query.get("hex");
  const type = (query.get("type") ?? "").toUpperCase();
  const spec = Object.hasOwn(SPECS, type) ? SPECS[type] : undefined;
  const family = spec && FAMILIES[spec.family];

  const [selected, setSelected] = useState<string | null>("engines");
  const [cutaway, setCutaway] = useState(false);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [choice, setChoice] = useState<Phase | "live">("parked");
  const { plane, status } = useLivePlane(hex);
  const ground = useGroundElevation(plane);
  const phase: Phase =
    choice !== "live"
      ? choice
      : plane
        ? guessPhase(plane.altitude, plane.vert_rate, ground)
        : "parked";
  const [aircraft, setAircraft] = useState<AircraftMetadata | null>(null);

  // Choosing an internal part opens the cutaway
  const select = useCallback((id: string) => {
    setSelected(id);
    if (INTERNAL.includes(id)) {
      setCutaway(true);
      setLayers([]);
    }
    if (id.startsWith("sys-")) {
      const layer = id.slice(4) as Layer;
      setLayers((on) => (on.includes(layer) ? on : [...on, layer]));
    }
  }, []);

  function toggle(layer: Layer) {
    if (!layers.includes(layer)) setSelected(`sys-${layer}`);
    setLayers((on) =>
      on.includes(layer) ? on.filter((l) => l !== layer) : [...on, layer]
    );
  }

  useEffect(() => {
    document.title = spec?.name ?? type ?? "Aircraft";
    if (!hex) return;
    const controller = new AbortController();
    getAircraftDetails(hex, controller.signal)
      .then(setAircraft)
      .catch(() => {});
    return () => controller.abort();
  }, [hex, type, spec]);

  return (
    <main className="sheet">
      <header>
        <h1>{spec?.name ?? aircraft?.type ?? (type || "Unknown aircraft")}</h1>
        <p>
          {[type, aircraft?.registration, aircraft?.registered_owner]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <a href="/">← Back to the map</a>
      </header>

      {!spec || !family ? (
        <section>
          <p>There is no technical sheet for this model yet.</p>
          <p>Available: {Object.keys(SPECS).join(", ")}</p>
        </section>
      ) : (
        <>
          <div className="explorer">
            <section>
              <div className="stage">
                <Load3D loading="Loading the 3D model…">
                  <ModelViewer
                    spec={spec}
                    selected={selected}
                    cutaway={cutaway}
                    layers={layers}
                    phase={phase}
                    onSelect={select}
                  />
                </Load3D>
              </div>
              <div className="toolbar">
                <button type="button" aria-pressed={cutaway} onClick={() => setCutaway(!cutaway)}>
                  Cutaway view
                </button>
                <span>Systems</span>
                {LAYERS.map((layer) => (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={layers.includes(layer.id)}
                    onClick={() => toggle(layer.id)}
                  >
                    {layer.label}
                  </button>
                ))}
              </div>
              <div className="toolbar">
                <span>Flight phase</span>
                {hex && (
                  <button type="button" aria-pressed={choice === "live"} onClick={() => setChoice("live")}>
                    Follow live
                  </button>
                )}
                {(Object.keys(PHASES) as Phase[]).map((key) => (
                  <button key={key} type="button" aria-pressed={choice === key} onClick={() => setChoice(key)}>
                    {PHASES[key].label}
                  </button>
                ))}
              </div>
              <p className="note">
                {choice === "live" &&
                  (plane
                    ? `Estimated from the live data: ${PHASES[phase].label.toLowerCase()}. `
                    : `${status} `)}
                {PHASES[phase].text}
              </p>
              <p className="note">
                Simplified model with typical door, antenna and system
                positions. Click a part, drag to rotate, scroll to zoom. Grid
                squares are 10 m.
              </p>
            </section>
            <ComponentPanel
              groups={GROUPS}
              components={COMPONENTS.filter(
                (c) => c.id !== "trimtank" || TECH[spec.family].trimTank
              ).map((c) => withFigures(componentFor(c, spec.family), spec))}
              engines={ENGINES[spec.code] ?? []}
              engineCount={spec.shape.engines}
              notes={family.notes}
              selected={selected}
              onSelect={select}
            />
          </div>

          {hex && (
            <LivePanel
              plane={plane}
              status={status}
              ceiling={performanceOf(spec).ceiling}
              cruise={spec.cruise}
            />
          )}

          <Load3D loading="Loading the engine…">
            <EngineViewer
              key={spec.code}
              engines={(ENGINES[spec.code] ?? []).map((engine) => engine.name)}
            />
          </Load3D>

          <section>
            <h2>Specifications and performance</h2>
            <table>
              <tbody>
                {rows(spec).map(([key, label, value]) => (
                  <tr key={key}>
                    <th>{label}</th>
                    <td>
                      {value}
                      {spec.unverified.includes(key) && " *"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="note">
              Typical published figures; they vary with the version.{" "}
              {spec.unverified.length > 0 && "* not checked against a source. "}
              <a href={family.source} target="_blank" rel="noreferrer">
                Source: {family.name} on Wikipedia
              </a>
              {CERTIFIED[spec.code] && (
                <>
                  {" · "}
                  <a href={CERTIFIED[spec.code].source} target="_blank" rel="noreferrer">
                    EASA type certificate data sheet
                  </a>
                </>
              )}
            </p>
          </section>

          <TechSections tech={TECH[spec.family]} />
        </>
      )}
    </main>
  );
}
