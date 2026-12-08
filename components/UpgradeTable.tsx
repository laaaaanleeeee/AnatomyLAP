import type { Confidence, LaptopModel } from "@/lib/types";
import { CONFIDENCE_LABEL } from "@/lib/confidence";
import { CONFIDENCE_LEVELS } from "@/lib/schema";
import { upgradeSections, type FactRow, type UpgradeSection } from "@/lib/model-view";
import { SECTION_FOR_KIND } from "@/lib/diagram";
import ConfidenceBadge from "./ConfidenceBadge";
import { SelectableSection } from "./LayoutSelection";
import SourceLinks from "./SourceLinks";
import TrackedLink from "./TrackedLink";
import styles from "./UpgradeTable.module.css";

function summary(counts: Record<Confidence, number>): string {
  const total = CONFIDENCE_LEVELS.reduce((n, level) => n + counts[level], 0);
  const parts = CONFIDENCE_LEVELS.filter((level) => counts[level] > 0).map(
    (level) => `${counts[level]} ${CONFIDENCE_LABEL[level].toLowerCase()}`
  );
  return `${total} thông số: ${parts.join(", ")}.`;
}

function ValueCell({ row }: { row: FactRow }) {
  const { fact } = row;
  if (fact.value === null) return <span className={styles.missing}>{row.display}</span>;
  if (fact.confidence === "unverified") {
    return (
      <span className={styles.uncertain}>
        <span aria-hidden="true">⚠ </span>
        {row.display}
      </span>
    );
  }
  return <span className={styles.value}>{row.display}</span>;
}

function Section({ model, section }: { model: LaptopModel; section: UpgradeSection }) {
  const headingId = `upgrade-${section.id}`;
  const items = model.layout.filter((l) => SECTION_FOR_KIND[l.kind] === section.id);
  return (
    <SelectableSection
      itemIds={items.map((l) => l.id)}
      className={styles.section}
      selectedClassName={styles.selected}
      buttonClassName={styles.locate}
      labelledBy={headingId}
      model={model.slug}
      kind={items[0]?.kind ?? null}
    >
      <h3 id={headingId}>{section.title}</h3>
      <p className={styles.summary}>{summary(section.confidenceCounts)}</p>

      {section.groups.map((group) => (
        <table key={group.id} className={styles.table}>
          {group.heading && <caption>{group.heading}</caption>}
          <thead>
            <tr>
              <th scope="col">Thông số</th>
              <th scope="col">Giá trị</th>
              <th scope="col">Độ tin cậy</th>
              <th scope="col">Nguồn</th>
            </tr>
          </thead>
          <tbody>
            {group.rows.map((row) => (
              <tr key={row.key} className={row.fact.confidence === "unverified" ? styles.rowWarn : undefined}>
                <th scope="row">{row.label}</th>
                <td data-label="Giá trị">
                  <ValueCell row={row} />
                  {row.fact.note && <p className={styles.note}>{row.fact.note}</p>}
                </td>
                <td data-label="Độ tin cậy">
                  <ConfidenceBadge level={row.fact.confidence} />
                </td>
                <td data-label="Nguồn" className={styles.sources}>
                  <SourceLinks sourceIds={row.fact.sourceIds} sources={model.sources} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}

      {section.id === "storage" && model.storage.slots.length === 0 && (
        <p className={styles.missing}>Chưa có dữ liệu về khe M.2 nào của máy này.</p>
      )}

      <p className={styles.docs}>
        <strong>Tài liệu chính thức: </strong>
        {section.officialDocs.length > 0 ? (
          section.officialDocs.map((s, i) => (
            <span key={s.id}>
              {i > 0 && "; "}
              <TrackedLink
                event="official_doc_click"
                props={{ model: model.slug, section: section.id }}
                href={s.url}
                target="_blank"
                rel="noreferrer"
              >
                {s.title}
              </TrackedLink>
            </span>
          ))
        ) : (
          <span className={styles.missing}>chưa có tài liệu của hãng cho phần này.</span>
        )}
      </p>
    </SelectableSection>
  );
}

/** Bảng "máy này nâng cấp được gì": RAM, SSD M.2, Wi-Fi; mỗi dòng có giá trị, nhãn tin cậy và nguồn. */
export default function UpgradeTable({ model }: { model: LaptopModel }) {
  return (
    <div className={styles.wrap}>
      {upgradeSections(model).map((section) => (
        <Section key={section.id} model={model} section={section} />
      ))}
    </div>
  );
}
