import type { ComponentData } from "@/lib/types";
import { CONFIDENCE_HINT, CONFIDENCE_LABEL } from "@/lib/confidence";
import styles from "./ComponentPanel.module.css";

function formatUpgradable(v: ComponentData["upgradable"]) {
  if (v === "unknown") return "Chưa rõ";
  return v ? "Nâng cấp được" : "Không nâng cấp được";
}

export default function ComponentPanel({ component }: { component: ComponentData | null }) {
  if (!component) {
    return (
      <aside className={styles.panel}>
        <p className={styles.empty}>Bấm vào một linh kiện trong mô hình để xem thông tin.</p>
      </aside>
    );
  }

  const specEntries = Object.entries(component.specs);

  return (
    <aside className={styles.panel}>
      <h2>{component.name}</h2>
      <p className={`${styles.badge} ${styles[component.confidence]}`}>
        {CONFIDENCE_LABEL[component.confidence]}
      </p>
      <p className={styles.hint}>{CONFIDENCE_HINT[component.confidence]}</p>

      <dl className={styles.specs}>
        <dt>Khả năng nâng cấp</dt>
        <dd>{formatUpgradable(component.upgradable)}</dd>
        {specEntries.map(([key, value]) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>{value === null ? "Chưa có dữ liệu" : String(value)}</dd>
          </div>
        ))}
      </dl>

      {component.notes && <p className={styles.hint}>{component.notes}</p>}

      {component.referenceLinks.length > 0 && (
        <ul className={styles.links}>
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
