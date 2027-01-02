import {
  FILTER_LABELS,
  NO_FILTERS,
  filterOptions,
  type FilterKey,
  type Filters,
} from "../services/filters";
import type { Aircraft } from "../types/aircraft";

interface Props {
  aircraft: Aircraft[];
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export default function AircraftFilters({
  aircraft,
  filters,
  onChange,
}: Props) {
  const pending = aircraft.filter((plane) => !plane.looked_up).length;
  const active = Object.values(filters).some(Boolean);

  return (
    <details className="filters">
      <summary>Filters{active ? " (active)" : ""}</summary>

      {(Object.keys(FILTER_LABELS) as FilterKey[]).map((key) => (
        <label key={key}>
          {FILTER_LABELS[key]}
          <select
            value={filters[key]}
            onChange={(e) => onChange({ ...filters, [key]: e.target.value })}
          >
            <option value="">All</option>
            {filterOptions(aircraft, filters, key).map(([value, count]) => (
              <option key={value} value={value}>
                {value} ({count})
              </option>
            ))}
          </select>
        </label>
      ))}

      {active && (
        <button type="button" onClick={() => onChange(NO_FILTERS)}>
          Clear filters
        </button>
      )}

      {pending > 0 && (
        <p className="muted">Looking up details: {pending} left</p>
      )}
    </details>
  );
}
