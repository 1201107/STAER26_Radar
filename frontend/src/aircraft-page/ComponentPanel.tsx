import type { Component, Group } from "./components";
import type { Engine } from "./engines";
import type { Family } from "./specs";

interface Props {
  groups: Group[];
  components: Component[];
  engines: Engine[];
  engineCount: number;
  notes: Family["notes"];
  selected: string | null;
  onSelect: (id: string) => void;
}

function Facts({ facts }: { facts: [string, string][] }) {
  return (
    <dl>
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ComponentPanel({
  groups,
  components,
  engines,
  engineCount,
  notes,
  selected,
  onSelect,
}: Props) {
  const current = components.find((c) => c.id === selected);

  return (
    <aside className="panel">
      <nav>
        {groups.map((group) => (
          <div key={group}>
            <h3>{group}</h3>
            {components
              .filter((c) => c.group === group)
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={c.id === selected}
                  onClick={() => onSelect(c.id)}
                >
                  {c.name}
                </button>
              ))}
          </div>
        ))}
      </nav>

      <article key={selected} aria-live="polite">
        {current && (
          <>
            <h2>{current.name}</h2>
            <p>{current.summary}</p>
            <Facts facts={current.facts} />
            {current.note && <p>{notes[current.note]}</p>}

            {current.id === "engines" && (
              <>
                <p className="note">
                  {engineCount} engines. Options for this model:
                </p>
                {engines.map((engine) => (
                  <section key={engine.name}>
                    <h4>{engine.name}</h4>
                    <Facts facts={engine.facts} />
                    {engine.source ? (
                      <a href={engine.source} target="_blank" rel="noreferrer">
                        Source
                      </a>
                    ) : (
                      <p className="note">No detailed figures yet.</p>
                    )}
                  </section>
                ))}
              </>
            )}
          </>
        )}
      </article>
    </aside>
  );
}
