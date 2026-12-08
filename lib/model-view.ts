/**
 * Chuẩn bị dữ liệu hiển thị: nhãn tiếng Việt cho loại linh kiện và từng thông số,
 * định dạng giá trị, và chọn các thông số tương ứng với một khối trong layout.
 */
import type { AnyFact, LaptopModel, LayoutItem, LayoutKind } from "./types.ts";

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
  interface: { label: "Giao tiếp" },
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
    display: item.position.value === null ? NO_DATA : "Minh họa theo nguồn",
    fact: item.position,
  });
  return out;
}
