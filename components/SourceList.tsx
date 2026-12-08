import type { LaptopModel } from "@/lib/types";
import { formatDateVi, SOURCE_KIND_LABEL } from "@/lib/model-view";
import styles from "./SourceList.module.css";

/** Toàn bộ nguồn của model, kèm loại nguồn, ngày truy cập và ngày cập nhật dữ liệu. */
export default function SourceList({ model }: { model: LaptopModel }) {
  return (
    <section className={styles.wrap} aria-labelledby="sources">
      <h2 id="sources">Nguồn dữ liệu</h2>
      <p className={styles.meta}>Dữ liệu cập nhật ngày {formatDateVi(model.lastUpdated)}.</p>
      {model.sources.length === 0 ? (
        <p className={styles.meta}>Chưa có nguồn nào.</p>
      ) : (
        <ol className={styles.list}>
          {model.sources.map((s) => (
            <li key={s.id}>
              {s.url ? (
                <a href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              ) : (
                s.title
              )}
              <span className={styles.meta}>
                {SOURCE_KIND_LABEL[s.kind]}
                {s.accessedAt && ` · truy cập ngày ${formatDateVi(s.accessedAt)}`}
                {!s.url && " · lưu nội bộ, không có link công khai"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
