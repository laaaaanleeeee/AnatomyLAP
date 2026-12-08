"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import type { LayoutKind } from "@/lib/types";

type LayoutSelection = { selectedId: string | null; select: (id: string | null) => void };

const Ctx = createContext<LayoutSelection>({ selectedId: null, select: () => {} });

/** Linh kiện đang chọn, dùng chung giữa sơ đồ 2D và bảng "nâng cấp được gì". */
export function LayoutSelectionProvider({ children }: { children: React.ReactNode }) {
  const [selectedId, select] = useState<string | null>(null);
  const value = useMemo(() => ({ selectedId, select }), [selectedId]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLayoutSelection(): LayoutSelection {
  return useContext(Ctx);
}

/**
 * Bọc một mục của bảng nâng cấp: làm nổi bật khi linh kiện tương ứng đang được chọn trên sơ đồ,
 * và có nút chọn linh kiện đó trên sơ đồ.
 */
export function SelectableSection({
  itemIds,
  className,
  selectedClassName,
  buttonClassName,
  labelledBy,
  model,
  kind,
  children,
}: {
  /** Id các khối layout thuộc mục này; khối đầu tiên được chọn khi bấm nút. */
  itemIds: string[];
  className: string;
  selectedClassName: string;
  buttonClassName: string;
  labelledBy: string;
  /** Slug model, để ghi sự kiện analytics. */
  model: string;
  /** Loại của khối đầu tiên (null nếu mục chưa có khối nào trên sơ đồ). */
  kind: LayoutKind | null;
  children: React.ReactNode;
}) {
  const { selectedId, select } = useLayoutSelection();
  const active = selectedId !== null && itemIds.includes(selectedId);
  return (
    <section
      className={active ? `${className} ${selectedClassName}` : className}
      aria-labelledby={labelledBy}
      data-selected={active || undefined}
    >
      {children}
      {itemIds.length > 0 && (
        <button
          type="button"
          className={buttonClassName}
          onClick={() => {
            select(itemIds[0]);
            if (kind) trackEvent("diagram_select", { model, kind, from: "table" });
            document.getElementById("diagram")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          Xem vị trí trên sơ đồ
        </button>
      )}
    </section>
  );
}
