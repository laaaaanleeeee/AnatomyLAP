import type { ComponentData } from "@/lib/types";
import { CONFIDENCE_HINT, CONFIDENCE_LABEL } from "@/lib/confidence";

function formatUpgradable(v: ComponentData["upgradable"]) {
  if (v === "unknown") return "Chưa rõ";
  return v ? "Nâng cấp được" : "Không nâng cấp được";
}

export default function ComponentPanel({ component }: { component: ComponentData | null }) {
  if (!component) {
    return (
      <aside className="panel">
        <p className="panel-empty">Bấm vào một linh kiện trong mô hình để xem thông tin.</p>
      </aside>
    );
  }

  const specEntries = Object.entries(component.specs);

  return (
    <aside className="panel">
      <h2>{component.name}</h2>
      <p className={`badge badge-${component.confidence}`}>{CONFIDENCE_LABEL[component.confidence]}</p>
      <p className="panel-hint">{CONFIDENCE_HINT[component.confidence]}</p>

      <dl className="specs">
        <dt>Khả năng nâng cấp</dt>
        <dd>{formatUpgradable(component.upgradable)}</dd>
        {specEntries.map(([key, value]) => (
          <div key={key} className="spec-row">
            <dt>{key}</dt>
            <dd>{value === null ? "Chưa có dữ liệu" : String(value)}</dd>
          </div>
        ))}
      </dl>

      {component.notes && <p className="panel-note">{component.notes}</p>}

      {component.referenceLinks.length > 0 && (
        <ul className="links">
          {component.referenceLinks.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noreferrer">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
