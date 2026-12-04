import type { LaptopModel, LayoutItem } from "@/lib/types";
import { CONFIDENCE_HINT, CONFIDENCE_LABEL } from "@/lib/confidence";
import { factsForLayoutItem, KIND_LABEL } from "@/lib/model-view";
import styles from "./ComponentPanel.module.css";

export default function ComponentPanel({ model, item }: { model: LaptopModel; item: LayoutItem | null }) {
  if (!item) {
    return (
      <aside className={styles.panel}>
        <p className={styles.empty}>Bấm vào một linh kiện trong mô hình để xem thông tin.</p>
      </aside>
    );
  }

  const facts = factsForLayoutItem(model, item);
  const sourceById = new Map(model.sources.map((s) => [s.id, s]));

  return (
    <aside className={styles.panel}>
      <h2>{KIND_LABEL[item.kind]}</h2>
      <dl className={styles.specs}>
        {facts.map((row) => (
          <div key={row.key} className={styles.row}>
            <dt>{row.label}</dt>
            <dd>
              <span className={row.fact.value === null ? styles.missing : undefined}>{row.display}</span>{" "}
              <span
                className={`${styles.badge} ${styles[row.fact.confidence]}`}
                title={CONFIDENCE_HINT[row.fact.confidence]}
              >
                {CONFIDENCE_LABEL[row.fact.confidence]}
              </span>
              {row.fact.note && <span className={styles.hint}>{row.fact.note}</span>}
              {row.fact.sourceIds.length > 0 && (
                <span className={styles.hint}>
                  Nguồn:{" "}
                  {row.fact.sourceIds.map((sid, i) => {
                    const source = sourceById.get(sid);
                    const label = source?.title ?? sid;
                    return (
                      <span key={sid}>
                        {i > 0 && ", "}
                        {source?.url ? (
                          <a href={source.url} target="_blank" rel="noreferrer">
                            {label}
                          </a>
                        ) : (
                          label
                        )}
                      </span>
                    );
                  })}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
