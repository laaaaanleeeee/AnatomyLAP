/**
 * Dữ liệu cho sơ đồ 2D nhìn từ đáy máy (F5), sinh hoàn toàn từ `layout` của model.
 *
 * Đơn vị: 1 đơn vị trong `layout` = 100 mm (khe M.2 2280 có kích thước 0.8 × 0.22).
 * Khối RAM, SSD, Wi-Fi vẽ theo kích thước chuẩn (JEDEC SODIMM, M.2) suy ra từ thông số;
 * `size` trong dữ liệu chỉ dùng để biết khối nằm ngang hay dọc. Linh kiện khác vẽ theo `size`.
 */
import type { LaptopModel, LayoutItem, LayoutKind } from "./types.ts";
import type { UpgradeSection } from "./model-view.ts";
import { KIND_LABEL } from "./model-view.ts";

export const MM_PER_UNIT = 100;

/** Mục của bảng "nâng cấp được gì" tương ứng với từng loại khối (để đồng bộ chọn). */
export const SECTION_FOR_KIND: Partial<Record<LayoutKind, UpgradeSection["id"]>> = {
  ram: "ram",
  ssd: "storage",
  wifi: "wifi",
};

const SODIMM_MM = { length: 69.6, width: 30 };
const M2_WIDTH_MM = 22;
const WIFI_MM = { "2230": { length: 30, width: 22 }, "1216": { length: 16, width: 12 } } as const;

export type Footprint = {
  /** Rộng (trục x) và cao (trục y) trên sơ đồ, theo đơn vị layout. */
  w: number;
  h: number;
  /** Giải thích kích thước khối cho người dùng. */
  sizeNote: string;
};

function oriented(item: LayoutItem, lengthMm: number, widthMm: number, sizeNote: string): Footprint {
  const long = lengthMm / MM_PER_UNIT;
  const short = widthMm / MM_PER_UNIT;
  const horizontal = item.size[0] >= item.size[2];
  return horizontal ? { w: long, h: short, sizeNote } : { w: short, h: long, sizeNote };
}

/** Kích thước khối trên sơ đồ: theo chuẩn công nghiệp với RAM/SSD/Wi-Fi, theo dữ liệu với phần còn lại. */
export function footprint(model: LaptopModel, item: LayoutItem): Footprint {
  switch (item.kind) {
    case "ram": {
      const note =
        model.ram.formFactor.value === "SODIMM"
          ? "Kích thước theo chuẩn SODIMM (69,6 × 30 mm)."
          : "Vẽ theo chuẩn SODIMM (69,6 × 30 mm); chuẩn module của máy chưa có dữ liệu.";
      return oriented(item, SODIMM_MM.length, SODIMM_MM.width, note);
    }
    case "ssd": {
      const sizes = model.storage.slots.find((s) => s.id === item.id)?.sizes.value ?? null;
      if (sizes && sizes.length > 0) {
        const longest = sizes.reduce((a, b) => (Number(b) > Number(a) ? b : a));
        const length = Number(longest.slice(2));
        return oriented(
          item,
          length,
          M2_WIDTH_MM,
          `Kích thước theo chuẩn M.2 ${longest} (22 × ${length} mm).`
        );
      }
      return oriented(
        item,
        80,
        M2_WIDTH_MM,
        "Vẽ theo M.2 2280 (22 × 80 mm) để minh họa; khe này hỗ trợ kích thước nào chưa có dữ liệu."
      );
    }
    case "wifi": {
      const size = model.wifi.size.value;
      if (size === "2230" || size === "1216") {
        const mm = WIFI_MM[size];
        return oriented(
          item,
          mm.length,
          mm.width,
          `Kích thước theo chuẩn M.2 ${size} (${mm.width} × ${mm.length} mm).`
        );
      }
      const note =
        size === "soldered"
          ? "Card Wi-Fi hàn trên bo mạch; vẽ theo M.2 2230 (22 × 30 mm) để minh họa."
          : "Vẽ theo M.2 2230 (22 × 30 mm) để minh họa; kích thước card chưa có dữ liệu.";
      return oriented(item, WIFI_MM["2230"].length, WIFI_MM["2230"].width, note);
    }
    default:
      return { w: item.size[0], h: item.size[2], sizeNote: "Kích thước ước lượng, chỉ để định hướng." };
  }
}

export type DiagramBlock = {
  item: LayoutItem;
  label: string;
  /** Góc trên bên trái của khối. */
  x: number;
  y: number;
  w: number;
  h: number;
  sizeNote: string;
  /** Vị trí chưa xác minh: vẽ mờ, viền nét đứt, có ký hiệu cảnh báo. */
  uncertain: boolean;
  /** Nắp lưng chỉ vẽ viền ngoài, không bấm được. */
  outline: boolean;
};

export type Diagram = {
  viewBox: [number, number, number, number];
  /** Sắp theo `layer` tăng dần: khối gần nắp lưng vẽ sau, nằm trên. */
  blocks: DiagramBlock[];
  /** Linh kiện chưa có vị trí: không vẽ được, liệt kê riêng. */
  unplaced: LayoutItem[];
};

const PADDING = 0.1;

export function buildDiagram(model: LaptopModel): Diagram {
  const blocks: DiagramBlock[] = [];
  const unplaced: LayoutItem[] = [];
  for (const item of model.layout) {
    const pos = item.position.value;
    if (pos === null) {
      unplaced.push(item);
      continue;
    }
    const { w, h, sizeNote } = footprint(model, item);
    blocks.push({
      item,
      label: KIND_LABEL[item.kind],
      x: pos[0] - w / 2,
      y: pos[1] - h / 2,
      w,
      h,
      sizeNote,
      uncertain: item.position.confidence === "unverified",
      outline: item.kind === "back-cover",
    });
  }
  blocks.sort((a, b) => a.item.layer - b.item.layer);

  if (blocks.length === 0) return { viewBox: [0, 0, 1, 1], blocks, unplaced };
  const minX = Math.min(...blocks.map((b) => b.x)) - PADDING;
  const minY = Math.min(...blocks.map((b) => b.y)) - PADDING;
  const maxX = Math.max(...blocks.map((b) => b.x + b.w)) + PADDING;
  const maxY = Math.max(...blocks.map((b) => b.y + b.h)) + PADDING;
  return { viewBox: [minX, minY, maxX - minX, maxY - minY], blocks, unplaced };
}

/** Khối đầu tiên thuộc một mục của bảng nâng cấp (dùng khi chọn từ bảng sang sơ đồ). */
export function firstItemForSection(model: LaptopModel, sectionId: UpgradeSection["id"]): LayoutItem | null {
  return model.layout.find((l) => SECTION_FOR_KIND[l.kind] === sectionId) ?? null;
}
