/**
 * Model mẫu cho test bộ quy tắc: mọi thông số tương thích đều có giá trị, nhãn vendor.
 * Dữ liệu giả lập cho test, không phải thông số máy thật.
 */
import { LaptopModelSchema } from "../schema";
import type { AnyFact, LaptopModel } from "../types";
import { makeValidModel } from "./model";

const v = <T>(value: T) => ({ value, confidence: "vendor" as const, sourceIds: ["s-vendor"] });

export function makeCompatModel(): LaptopModel {
  const m = makeValidModel();
  m.ram = {
    generation: v("DDR4" as const),
    formFactor: v("SODIMM" as const),
    slots: v(2),
    solderedGB: v(0),
    maxPerSlotGB: v(32),
    maxTotalGB: v(64),
    supportedSpeedMTs: v(3200),
  };
  m.storage = {
    slotCount: v(2),
    slots: [
      {
        id: "ssd-1",
        sizes: v(["2280" as const]),
        protocols: v(["NVMe" as const]),
        pcieGen: v(3),
        doubleSidedOk: v(true),
        occupiedByDefault: v(true),
      },
      {
        id: "ssd-2",
        sizes: v(["2280" as const]),
        protocols: v(["NVMe" as const, "SATA" as const]),
        pcieGen: v(3),
        doubleSidedOk: v(false),
        occupiedByDefault: v(false),
      },
    ],
  };
  m.wifi = {
    size: v("2230" as const),
    interface: v("PCIe" as const),
    biosWhitelist: v(false),
    antennaCount: v(2),
  };
  m.layout = m.layout.filter((l) => l.kind !== "ssd");
  m.layout.push(
    {
      id: "ssd-1",
      kind: "ssd",
      position: { value: null, confidence: "unverified", sourceIds: [] },
      size: [0.8, 0.04, 0.22],
      layer: 1,
    },
    {
      id: "ssd-2",
      kind: "ssd",
      position: { value: null, confidence: "unverified", sourceIds: [] },
      size: [0.8, 0.04, 0.22],
      layer: 1,
    }
  );
  return LaptopModelSchema.parse(m);
}

/** Sửa một thông số (bỏ qua schema) để tạo ca thiếu dữ liệu / chưa xác minh. */
export function setFact(model: LaptopModel, path: (string | number)[], patch: Partial<AnyFact>): LaptopModel {
  const copy = structuredClone(model);
  let target: Record<string | number, unknown> = copy as never;
  for (const p of path.slice(0, -1)) target = target[p] as never;
  const key = path[path.length - 1];
  target[key] = { ...(target[key] as object), ...patch };
  return copy;
}
