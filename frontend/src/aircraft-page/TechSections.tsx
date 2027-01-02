import type { Item, Tech } from "./tech";

function Table({ title, items }: { title: string; items: Item[] }) {
  return (
    <section>
      <h2>{title}</h2>
      <table>
        <tbody>
          {items.map((item) => (
            <tr key={item.label}>
              <th>{item.label}</th>
              <td>
                {item.text}
                {!item.checked && " *"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default function TechSections({ tech }: { tech: Tech }) {
  return (
    <>
      <Table title="Systems" items={tech.systems} />
      <Table title="Structure and materials" items={tech.materials} />
      <p className="note">* general knowledge, not checked against a source.</p>
    </>
  );
}
