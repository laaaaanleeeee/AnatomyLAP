/**
 * Kiểu kết quả của bộ quy tắc tương thích (SPEC mục 6.1).
 * Bộ quy tắc là nơi duy nhất đưa ra kết luận; AI (F9) chỉ diễn đạt lại.
 */
import type { Confidence } from "../types.ts";

/** Kết luận cuối: lắp được / có lưu ý / không lắp được / chưa đủ dữ liệu. */
export type CompatStatus = "compatible" | "caution" | "incompatible" | "unknown";

/** Kết quả của một điều kiện. */
export type CheckStatus = "pass" | "caution" | "fail" | "unknown";

/** Một thông số của máy đã dùng để kiểm tra một điều kiện. */
export type UsedFact = {
  /** Đường dẫn trường, ví dụ "ram.maxTotalGB" hoặc "storage.ssd-1.pcieGen". */
  key: string;
  label: string;
  /** Giá trị đã định dạng để hiển thị ("Chưa có dữ liệu" nếu null). */
  display: string;
  confidence: Confidence;
  sourceIds: string[];
};

export type CheckResult = {
  id: string;
  /** Tên điều kiện, ví dụ "Thế hệ RAM". */
  label: string;
  status: CheckStatus;
  /** Lý do ngắn bằng tiếng Việt. */
  reason: string;
  facts: UsedFact[];
  /** Gợi ý tự kiểm tra thêm ở đâu khi thiếu dữ liệu. */
  hints: string[];
};

export type CompatResult = {
  status: CompatStatus;
  reason: string;
  checks: CheckResult[];
  /** Nhãn thấp nhất trong mọi thông số đã dùng ("unverified" nếu không dùng thông số nào). */
  confidence: Confidence;
  /** Hợp các nguồn của mọi thông số đã dùng. */
  sourceIds: string[];
  /** Với SSD: khe đã dùng để kết luận. */
  slotId?: string;
};
