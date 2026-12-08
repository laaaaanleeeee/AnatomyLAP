"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { searchModels } from "@/lib/model-search";
import styles from "./ModelSearch.module.css";

export type ModelListItem = {
  slug: string;
  brand: string;
  series: string;
  modelCode: string;
  sku?: string;
  name: string;
  updated: string;
};

/** Danh sách model ở trang chủ, lọc theo tên ngay khi gõ. */
export default function ModelSearch({ models }: { models: ModelListItem[] }) {
  const [query, setQuery] = useState("");
  const inputId = useId();
  const results = searchModels(models, query);

  return (
    <div>
      <label htmlFor={inputId} className={styles.label}>
        Tìm theo tên máy
      </label>
      <input
        id={inputId}
        type="search"
        className={styles.input}
        placeholder="Ví dụ: Katana GF66, 11UC"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoComplete="off"
      />
      <p className={styles.count} aria-live="polite">
        {query.trim() === "" ? `${models.length} model` : `${results.length} / ${models.length} model khớp`}
      </p>

      {results.length === 0 ? (
        <p className={styles.empty}>Không tìm thấy model nào khớp &ldquo;{query.trim()}&rdquo;.</p>
      ) : (
        <ul className={styles.list}>
          {results.map((m) => (
            <li key={m.slug}>
              <Link href={`/models/${m.slug}`}>
                <span className={styles.name}>{m.name}</span>
                {m.sku && <small>SKU: {m.sku}</small>}
                <small>Dữ liệu cập nhật ngày {m.updated}</small>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
