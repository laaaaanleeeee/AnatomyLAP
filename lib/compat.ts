/**
 * Khung tra cứu tương thích theo quy tắc (giai đoạn 3).
 * Nguyên tắc: so khớp thông số với thông số; LLM chỉ diễn đạt lại kết quả.
 * Thiếu dữ liệu => trả "unknown", không đoán.
 */
import type { ComponentData } from "./types";

export type CompatResult =
  | { status: "compatible"; reason: string }
  | { status: "incompatible"; reason: string }
  | { status: "unknown"; reason: string };

export interface RamCandidate {
  type: string; // ví dụ "DDR4"
  capacityGB: number;
}

export function checkRam(component: ComponentData, candidate: RamCandidate): CompatResult {
  const supported = component.specs["type"];
  if (supported == null) {
    return { status: "unknown", reason: "Chưa có dữ liệu loại RAM của model này." };
  }
  // TODO (giai đoạn 3): so khớp type, dung lượng tối đa, số khe, tốc độ.
  return supported === candidate.type
    ? { status: "unknown", reason: "Khung chưa hoàn thiện." }
    : { status: "incompatible", reason: `Model này dùng ${String(supported)}.` };
}
