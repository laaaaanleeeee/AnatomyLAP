/**
 * Kiểu dữ liệu sinh từ schema Zod (lib/schema.ts). Không viết interface bằng tay ở đây.
 * Ý nghĩa các nhãn tin cậy: xem docs/DATA_GUIDE.md.
 */
import type { z } from "zod";
import type {
  AnyFactSchema,
  BatterySpecSchema,
  ConfidenceSchema,
  LaptopModelSchema,
  LayoutItemSchema,
  M2SlotSpecSchema,
  RamSpecSchema,
  SourceSchema,
  StorageSpecSchema,
  WifiSpecSchema,
} from "./schema.ts";

export type Confidence = z.infer<typeof ConfidenceSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type AnyFact = z.infer<typeof AnyFactSchema>;
export type RamSpec = z.infer<typeof RamSpecSchema>;
export type M2SlotSpec = z.infer<typeof M2SlotSpecSchema>;
export type StorageSpec = z.infer<typeof StorageSpecSchema>;
export type WifiSpec = z.infer<typeof WifiSpecSchema>;
export type BatterySpec = z.infer<typeof BatterySpecSchema>;
export type LayoutItem = z.infer<typeof LayoutItemSchema>;
export type LayoutKind = LayoutItem["kind"];
export type LaptopModel = z.infer<typeof LaptopModelSchema>;
