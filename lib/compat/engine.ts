/**
 * Phần chung của bộ quy tắc. Các bất biến (skill compat-rule) được thực thi tại đây,
 * không phụ thuộc vào từng quy tắc riêng:
 *  - thông số null → điều kiện "unknown";
 *  - thông số unverified → điều kiện "unknown" (kể cả khi giá trị "khớp" hay "không khớp");
 *  - kết quả mang nhãn thấp nhất trong các thông số đã dùng.
 * Mọi hàm đều thuần: không đọc file, không gọi mạng.
 */
import type { AnyFact, Confidence } from "../types.ts";
import { formatFactValue, type FieldDef } from "../model-view.ts";
import { hintFor } from "./hints.ts";
import type { CheckResult, CheckStatus, CompatResult, CompatStatus, UsedFact } from "./types.ts";

/** Một thông số của máy mà điều kiện cần dùng. */
export type FactRef = { key: string; def: FieldDef; fact: AnyFact };

export type Decision = { status: Exclude<CheckStatus, "unknown">; reason: string };

const CONFIDENCE_RANK: Record<Confidence, number> = { verified: 3, vendor: 2, reference: 1, unverified: 0 };

export function lowestConfidence(levels: Confidence[]): Confidence {
  if (levels.length === 0) return "unverified";
  return levels.reduce((low, c) => (CONFIDENCE_RANK[c] < CONFIDENCE_RANK[low] ? c : low));
}

function toUsedFact(ref: FactRef): UsedFact {
  return {
    key: ref.key,
    label: ref.def.label,
    display: formatFactValue(ref.fact.value, ref.def.format),
    confidence: ref.fact.confidence,
    sourceIds: ref.fact.sourceIds,
  };
}

/**
 * Viết thường chữ cái đầu để ghép vào giữa câu ("Máy dùng DDR4" → "máy dùng DDR4"), nhưng giữ nguyên
 * từ viết tắt và tên riêng: từ đầu tiên có chữ hoa hoặc chữ số sau ký tự đầu (RAM, SSD, PCIe, Wi-Fi, M.2).
 */
export function lowerFirst(s: string): string {
  const firstWord = s.split(/\s/, 1)[0] ?? "";
  if (/[\p{Lu}\d]/u.test(firstWord.slice(1))) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/**
 * Kiểm tra một điều kiện. `decide` chỉ được gọi khi mọi thông số trong `refs` đều có giá trị,
 * nên bên trong có thể đọc giá trị mà không cần kiểm tra null.
 */
export function evaluate(id: string, label: string, refs: FactRef[], decide: () => Decision): CheckResult {
  const facts = refs.map(toUsedFact);
  const missing = refs.filter((r) => r.fact.value === null);
  if (missing.length > 0) {
    return {
      id,
      label,
      status: "unknown",
      reason: `Chưa có dữ liệu: ${missing.map((r) => lowerFirst(r.def.label)).join(", ")}.`,
      facts,
      hints: missing.map((r) => hintFor(r.key)),
    };
  }
  const decision = decide();
  const unverified = refs.filter((r) => r.fact.confidence === "unverified");
  if (unverified.length > 0) {
    return {
      id,
      label,
      status: "unknown",
      reason: `Theo dữ liệu chưa xác minh: ${lowerFirst(decision.reason)} Cần xác minh ${unverified
        .map((r) => lowerFirst(r.def.label))
        .join(", ")} trước khi kết luận.`,
      facts,
      hints: unverified.map((r) => hintFor(r.key)),
    };
  }
  return { id, label, status: decision.status, reason: decision.reason, facts, hints: [] };
}

/** Điều kiện chỉ dựa trên thông số linh kiện (không cần dữ liệu máy). */
export function evaluatePartOnly(id: string, label: string, decision: Decision): CheckResult {
  return { id, label, status: decision.status, reason: decision.reason, facts: [], hints: [] };
}

/** Gộp các điều kiện: không đạt > thiếu dữ liệu > có lưu ý > đạt. */
export function aggregate(checks: CheckResult[]): CompatResult {
  const facts = checks.flatMap((c) => c.facts);
  const confidence = lowestConfidence(facts.map((f) => f.confidence));
  const sourceIds = [...new Set(facts.flatMap((f) => f.sourceIds))];
  const by = (s: CheckStatus) => checks.filter((c) => c.status === s);

  let status: CompatStatus;
  let reason: string;
  if (checks.length === 0) {
    status = "unknown";
    reason = "Chưa có điều kiện nào được kiểm tra.";
  } else if (by("fail").length > 0) {
    status = "incompatible";
    reason = `Không lắp được: ${by("fail")
      .map((c) => lowerFirst(c.reason))
      .join(" ")}`;
  } else if (by("unknown").length > 0) {
    status = "unknown";
    reason = `Chưa đủ dữ liệu để kết luận (${by("unknown")
      .map((c) => lowerFirst(c.label))
      .join(", ")}).`;
  } else if (by("caution").length > 0) {
    status = "caution";
    reason = `Lắp được, có lưu ý: ${by("caution")
      .map((c) => lowerFirst(c.reason))
      .join(" ")}`;
  } else {
    status = "compatible";
    reason = "Lắp được: mọi điều kiện đều thỏa với dữ liệu đã xác minh.";
  }
  return { status, reason, checks, confidence, sourceIds };
}

const STATUS_RANK: Record<CompatStatus, number> = { compatible: 3, caution: 2, unknown: 1, incompatible: 0 };

/** Chọn kết quả tốt nhất (dùng khi có nhiều khe để lắp). */
export function best(results: CompatResult[]): CompatResult | undefined {
  return results.reduce<CompatResult | undefined>(
    (top, r) => (!top || STATUS_RANK[r.status] > STATUS_RANK[top.status] ? r : top),
    undefined
  );
}
