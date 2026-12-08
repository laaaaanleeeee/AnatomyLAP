/**
 * Điểm vào của bộ quy tắc tương thích: checkPart(model, part).
 * Đầu vào phải được parse bằng PartSchema trước (form F4, bước trích xuất của AI F9).
 */
import type { LaptopModel } from "../types.ts";
import type { Part } from "./input.ts";
import { checkRam } from "./ram.ts";
import { checkSsd } from "./ssd.ts";
import type { CompatResult } from "./types.ts";
import { checkWifi } from "./wifi.ts";

export function checkPart(model: LaptopModel, part: Part): CompatResult {
  switch (part.kind) {
    case "ram":
      return checkRam(model, part);
    case "ssd":
      return checkSsd(model, part);
    case "wifi":
      return checkWifi(model, part);
  }
}

export * from "./input.ts";
export type * from "./types.ts";
