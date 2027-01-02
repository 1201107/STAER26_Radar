import { emergency } from "../services/emergency";
import type { Aircraft } from "../types/aircraft";

interface Props {
  aircraft: Aircraft[];
  selectedHex: string | null;
  onSelect: (hex: string) => void;
}

export default function AircraftList({
  aircraft,
  selectedHex,
  onSelect,
}: Props) {
  return (
    <div className="aircraft-list">
      {aircraft.map((plane) => (
        <button
          key={plane.hex}
          className={`aircraft-item ${
            selectedHex === plane.hex ? "selected" : ""
          } ${emergency(plane) ? "emergency" : ""}`}
          onClick={() => onSelect(plane.hex)}
        >
          <div>
            <strong>{plane.flight?.trim() || plane.hex}</strong>
            <span>
              {plane.hex.toUpperCase()} ·{" "}
              {{ local: "Local", adsblol: "adsb.lol", both: "Local + adsb.lol" }[plane.source]}
              {emergency(plane) && <em className="squawk"> · {plane.squawk}</em>}
              {(plane.lat == null || plane.lon == null) && (
                <em className="no-position"> · no position</em>
              )}
            </span>
          </div>

          <div className="aircraft-item-data">
            <span>
              {plane.altitude != null
                ? `${plane.altitude.toLocaleString()} ft`
                : "Altitude N/A"}
            </span>
            <span>
              {plane.speed != null ? `${plane.speed} kt` : "Speed N/A"}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}