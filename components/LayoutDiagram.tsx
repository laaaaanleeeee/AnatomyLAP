"use client";

import type { KeyboardEvent } from "react";
import type { LaptopModel } from "@/lib/types";
import { trackEvent } from "@/lib/analytics";
import { buildDiagram, SECTION_FOR_KIND, type DiagramBlock } from "@/lib/diagram";
import { KIND_LABEL } from "@/lib/model-view";
import ComponentPanel from "./ComponentPanel";
import { useLayoutSelection } from "./LayoutSelection";
import styles from "./LayoutDiagram.module.css";

const WARN = "⚠";

function onActivate(e: KeyboardEvent, action: () => void) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    action();
  }
}

function Block({
  block,
  selected,
  onSelect,
}: {
  block: DiagramBlock;
  selected: boolean;
  onSelect: () => void;
}) {
  const { x, y, w, h, label, uncertain } = block;
  const fontSize = Math.min(0.09, h * 0.4, w * 0.22);
  const name = `${label}${uncertain ? ", vị trí chưa xác minh" : ""}`;

  if (block.outline) {
    return <rect className={styles.outline} x={x} y={y} width={w} height={h} rx={0.06} />;
  }

  const classes = [
    styles.block,
    styles[block.item.kind],
    uncertain && styles.uncertain,
    selected && styles.selected,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <g
      className={classes}
      role="button"
      tabIndex={0}
      aria-label={name}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(e) => onActivate(e, onSelect)}
    >
      <title>{`${name}. ${block.sizeNote}`}</title>
      <rect x={x} y={y} width={w} height={h} rx={0.02} vectorEffect="non-scaling-stroke" />
      <text x={x + w / 2} y={y + h / 2} fontSize={fontSize} textAnchor="middle" dominantBaseline="central">
        {uncertain ? `${WARN} ${label}` : label}
      </text>
    </g>
  );
}

/** Sơ đồ 2D nhìn từ đáy máy, sinh từ `layout`; bấm vào linh kiện để xem thông tin. */
export default function LayoutDiagram({ model }: { model: LaptopModel }) {
  const { selectedId, select } = useLayoutSelection();
  const diagram = buildDiagram(model);
  const selected = model.layout.find((l) => l.id === selectedId) ?? null;
  const selectedBlock = diagram.blocks.find((b) => b.item.id === selectedId);
  const section = selected ? SECTION_FOR_KIND[selected.kind] : undefined;
  const choosable = [...diagram.blocks.filter((b) => !b.outline).map((b) => b.item), ...diagram.unplaced];
  const toggle = (id: string, from: "diagram" | "picker") => {
    if (selectedId === id) return select(null);
    select(id);
    const item = model.layout.find((l) => l.id === id);
    if (item) trackEvent("diagram_select", { model: model.slug, kind: item.kind, from });
  };

  return (
    <div className={styles.viewer}>
      <figure className={styles.figure}>
        {diagram.blocks.length > 0 ? (
          <svg
            className={styles.svg}
            viewBox={diagram.viewBox.join(" ")}
            role="group"
            aria-label={`Sơ đồ vị trí linh kiện ${model.brand} ${model.series} ${model.modelCode}, nhìn từ đáy máy`}
          >
            {diagram.blocks.map((b) => (
              <Block
                key={b.item.id}
                block={b}
                selected={b.item.id === selectedId}
                onSelect={() => toggle(b.item.id, "diagram")}
              />
            ))}
          </svg>
        ) : (
          <p className={styles.empty}>Chưa có dữ liệu vị trí linh kiện nào để vẽ sơ đồ.</p>
        )}
        <figcaption className={styles.caption}>
          Sơ đồ minh họa nhìn từ đáy máy, không phải bản vẽ kỹ thuật. Khối mờ, viền nét đứt, có dấu {WARN} là
          vị trí chưa xác minh.
        </figcaption>

        <div className={styles.picker}>
          <span className={styles.pickerLabel}>Chọn linh kiện:</span>
          <ul>
            {choosable.map((item) => {
              const uncertain = item.position.confidence === "unverified";
              const placed = item.position.value !== null;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={item.id === selectedId}
                    className={item.id === selectedId ? styles.chipActive : styles.chip}
                    onClick={() => toggle(item.id, "picker")}
                  >
                    {uncertain && <span aria-hidden="true">{WARN} </span>}
                    {KIND_LABEL[item.kind]}
                    {model.layout.filter((l) => l.kind === item.kind).length > 1 && ` (${item.id})`}
                    {!placed && " · chưa có vị trí"}
                    {uncertain && <span className={styles.srOnly}>, vị trí chưa xác minh</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </figure>

      <ComponentPanel model={model} item={selected}>
        {selected && (
          <div className={styles.extra}>
            {selectedBlock ? (
              <p>{selectedBlock.sizeNote}</p>
            ) : (
              <p>Linh kiện này chưa có dữ liệu vị trí nên không hiện trên sơ đồ.</p>
            )}
            {section && <a href={`#upgrade-${section}`}>Xem trong bảng &ldquo;nâng cấp được gì&rdquo;</a>}
          </div>
        )}
      </ComponentPanel>
    </div>
  );
}
