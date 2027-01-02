import { emergency } from "../services/emergency";
import type { Aircraft } from "../types/aircraft";

export default function EmergencyBanner({
  aircraft,
  onSelect,
}: {
  aircraft: Aircraft[];
  onSelect: (hex: string) => void;
}) {
  const urgent = aircraft.filter(emergency);
  if (!urgent.length) return null;

  return (
    <div className="emergency-banner" role="alert">
      <strong>⚠ Emergency</strong>
      {urgent.map((plane) => (
        <button key={plane.hex} type="button" onClick={() => onSelect(plane.hex)}>
          {plane.flight?.trim() || plane.hex.toUpperCase()} · {plane.squawk} {emergency(plane)}
          {(plane.lat == null || plane.lon == null) && " (no position)"}
        </button>
      ))}
    </div>
  );
}
