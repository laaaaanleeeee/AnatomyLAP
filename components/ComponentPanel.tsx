import type { LaptopModel, LayoutItem } from "@/lib/types";
import { factsForLayoutItem, KIND_LABEL } from "@/lib/model-view";
import ConfidenceBadge from "./ConfidenceBadge";
import SourceLinks from "./SourceLinks";
import styles from "./ComponentPanel.module.css";

export default function ComponentPanel({
  model,
  item,
  children,
}: {
  model: LaptopModel;
  item: LayoutItem | null;
  /** Nội dung thêm ở cuối bảng (ví dụ kích thước khối, link sang bảng nâng cấp). */
  children?: React.ReactNode;
}) {
  if (!item) {
    return (
      <aside className={styles.panel}>
        <p className={styles.empty}>Bấm vào một linh kiện để xem thông tin.</p>
      </aside>
    );
  }

  const facts = factsForLayoutItem(model, item);

  return (
    <aside className={styles.panel}>
      <h2>{KIND_LABEL[item.kind]}</h2>
      <dl className={styles.specs}>
        {facts.map((row) => (
          <div key={row.key} className={styles.row}>
            <dt>{row.label}</dt>
            <dd>
              <span className={row.fact.value === null ? styles.missing : undefined}>{row.display}</span>{" "}
              <ConfidenceBadge level={row.fact.confidence} />
              {row.fact.note && <span className={styles.hint}>{row.fact.note}</span>}
              {row.fact.sourceIds.length > 0 && (
                <span className={styles.hint}>
                  Nguồn: <SourceLinks sourceIds={row.fact.sourceIds} sources={model.sources} />
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </aside>
  );
}
