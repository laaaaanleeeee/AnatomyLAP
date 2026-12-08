"use client";

import { createContext, useContext, useMemo, useState } from "react";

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
  children,
}: {
  itemIds: string[];
  className: string;
  selectedClassName: string;
  buttonClassName: string;
  labelledBy: string;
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
            document.getElementById("diagram")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          Xem vị trí trên sơ đồ
        </button>
      )}
    </section>
  );
}
