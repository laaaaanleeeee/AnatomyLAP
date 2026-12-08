/**
 * Chuẩn bị dữ liệu hiển thị: nhãn tiếng Việt cho loại linh kiện và từng thông số,
 * định dạng giá trị, và chọn các thông số tương ứng với một khối trong layout.
 */
import type { AnyFact, Confidence, LaptopModel, LayoutItem, LayoutKind, Source } from "./types.ts";

export const KIND_LABEL: Record<LayoutKind, string> = {
  "back-cover": "Nắp lưng",
  battery: "Pin",
  mainboard: "Bo mạch chủ",
  ram: "RAM",
  ssd: "Khe SSD M.2",
  wifi: "Card Wi-Fi",
  fan: "Quạt",
  heatpipe: "Ống đồng tản nhiệt",
};

export const NO_DATA = "Chưa có dữ liệu";

export type FieldDef = { label: string; format?: (value: unknown) => string };

const unit = (u: string) => (v: unknown) => `${String(v)} ${u}`;

export const RAM_FIELDS: Record<string, FieldDef> = {
  generation: { label: "Thế hệ" },
  formFactor: { label: "Chuẩn" },
  slots: { label: "Số khe" },
  solderedGB: { label: "RAM hàn trên bo mạch", format: unit("GB") },
  maxPerSlotGB: { label: "Tối đa mỗi khe", format: unit("GB") },
  maxTotalGB: { label: "Tối đa tổng", format: unit("GB") },
  supportedSpeedMTs: { label: "Tốc độ hỗ trợ", format: unit("MT/s") },
};

export const STORAGE_FIELDS: Record<string, FieldDef> = {
  slotCount: { label: "Tổng số khe M.2 của máy" },
};

export const M2_SLOT_FIELDS: Record<string, FieldDef> = {
  sizes: { label: "Kích thước hỗ trợ" },
  protocols: { label: "Giao thức" },
  pcieGen: { label: "Thế hệ PCIe", format: (v) => `Gen ${String(v)}` },
  doubleSidedOk: { label: "Hỗ trợ SSD hai mặt chip" },
  occupiedByDefault: { label: "Đang lắp sẵn SSD" },
};

export const WIFI_FIELDS: Record<string, FieldDef> = {
  size: { label: "Kích thước" },
  interface: { label: "Khe nhận card loại" },
  biosWhitelist: { label: "Có whitelist trong BIOS" },
  antennaCount: { label: "Số dây antenna" },
};

const BATTERY_FIELDS: Record<string, FieldDef> = {
  capacityWh: { label: "Dung lượng (tham khảo)", format: unit("Wh") },
};

/** Định dạng giá trị một thông số; null luôn là "Chưa có dữ liệu". */
export function formatFactValue(value: unknown, format?: (value: unknown) => string): string {
  if (value === null || value === undefined) return NO_DATA;
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (Array.isArray(value)) return value.map(String).join(", ");
  return format ? format(value) : String(value);
}

export type FactRow = { key: string; label: string; display: string; fact: AnyFact };

function rows(
  group: Record<string, unknown>,
  fields: Record<string, FieldDef>,
  keyPrefix: string
): FactRow[] {
  return Object.entries(fields).map(([key, def]) => {
    const f = group[key] as AnyFact;
    return {
      key: `${keyPrefix}.${key}`,
      label: def.label,
      display: formatFactValue(f.value, def.format),
      fact: f,
    };
  });
}

/** Các thông số hiển thị khi người dùng chọn một khối trong sơ đồ. */
export function factsForLayoutItem(model: LaptopModel, item: LayoutItem): FactRow[] {
  const out: FactRow[] = [];
  switch (item.kind) {
    case "ram":
      out.push(...rows(model.ram, RAM_FIELDS, "ram"));
      break;
    case "ssd": {
      const slot = model.storage.slots.find((s) => s.id === item.id);
      if (slot) out.push(...rows(slot, M2_SLOT_FIELDS, `storage.${slot.id}`));
      out.push(...rows(model.storage, STORAGE_FIELDS, "storage"));
      break;
    }
    case "wifi":
      out.push(...rows(model.wifi, WIFI_FIELDS, "wifi"));
      break;
    case "battery":
      out.push(...rows(model.battery, BATTERY_FIELDS, "battery"));
      break;
  }
  out.push({
    key: `layout.${item.id}.position`,
    label: "Vị trí trên sơ đồ",
    display:
      item.position.value === null
        ? NO_DATA
        : item.position.confidence === "unverified"
          ? "Ước lượng, chưa có nguồn xác nhận"
          : "Minh họa theo nguồn",
    fact: item.position,
  });
  return out;
}

// ---------------------------------------------------------------------------
// Bảng "máy này nâng cấp được gì" (F3)
// ---------------------------------------------------------------------------

export const SOURCE_KIND_LABEL: Record<Source["kind"], string> = {
  "vendor-doc": "Tài liệu hãng",
  teardown: "Bài tháo máy",
  video: "Video",
  forum: "Diễn đàn",
  "own-reading": "Đọc trên máy thật",
  other: "Nguồn khác",
};

export type UpgradeGroup = { id: string; heading: string | null; rows: FactRow[] };

export type UpgradeSection = {
  id: "ram" | "storage" | "wifi";
  title: string;
  groups: UpgradeGroup[];
  /** Tài liệu chính thức (nguồn vendor-doc có link) mà các thông số trong mục đã dùng. */
  officialDocs: Source[];
  /** Số thông số theo nhãn tin cậy, để tóm tắt mức độ chắc chắn của mục. */
  confidenceCounts: Record<Confidence, number>;
};

function countConfidence(rowList: FactRow[]): Record<Confidence, number> {
  const counts: Record<Confidence, number> = { verified: 0, vendor: 0, reference: 0, unverified: 0 };
  for (const r of rowList) counts[r.fact.confidence] += 1;
  return counts;
}

/** Nguồn vendor-doc có URL được các thông số trích dẫn, theo thứ tự xuất hiện, không trùng. */
export function officialDocsFor(model: LaptopModel, rowList: FactRow[]): Source[] {
  const sourceById = new Map(model.sources.map((s) => [s.id, s]));
  const out: Source[] = [];
  const seen = new Set<string>();
  for (const r of rowList) {
    for (const sid of r.fact.sourceIds) {
      const s = sourceById.get(sid);
      if (s && s.kind === "vendor-doc" && s.url && !seen.has(s.id)) {
        seen.add(s.id);
        out.push(s);
      }
    }
  }
  return out;
}

function section(
  model: LaptopModel,
  id: UpgradeSection["id"],
  title: string,
  groups: UpgradeGroup[]
): UpgradeSection {
  const all = groups.flatMap((g) => g.rows);
  return {
    id,
    title,
    groups,
    officialDocs: officialDocsFor(model, all),
    confidenceCounts: countConfidence(all),
  };
}

/** Ba mục RAM, SSD M.2, Wi-Fi của bảng "nâng cấp được gì", sinh hoàn toàn từ dữ liệu model. */
export function upgradeSections(model: LaptopModel): UpgradeSection[] {
  const storageGroups: UpgradeGroup[] = [
    { id: "storage", heading: null, rows: rows(model.storage, STORAGE_FIELDS, "storage") },
    ...model.storage.slots.map((slot, i) => ({
      id: `storage.${slot.id}`,
      heading: `Khe M.2 thứ ${i + 1}`,
      rows: rows(slot, M2_SLOT_FIELDS, `storage.${slot.id}`),
    })),
  ];
  return [
    section(model, "ram", "RAM", [{ id: "ram", heading: null, rows: rows(model.ram, RAM_FIELDS, "ram") }]),
    section(model, "storage", "SSD M.2", storageGroups),
    section(model, "wifi", "Card Wi-Fi", [
      { id: "wifi", heading: null, rows: rows(model.wifi, WIFI_FIELDS, "wifi") },
    ]),
  ];
}

/** "2026-12-04" → "04/12/2026" (định dạng ngày Việt Nam). Chuỗi sai dạng giữ nguyên. */
export function formatDateVi(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : isoDate;
}
