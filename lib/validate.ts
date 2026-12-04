/**
 * Kiểm tra một file dữ liệu model. Dùng chung cho scripts/validate-data.ts,
 * lib/data.ts (khi build) và test. Hàm thuần: không đọc file.
 */
import type { z } from "zod";
import { LaptopModelSchema } from "./schema.ts";
import type { LaptopModel } from "./types.ts";

export type ValidationResult = { ok: true; model: LaptopModel } | { ok: false; errors: string[] };

/** Đường dẫn trường dạng "storage.slots.0.pcieGen"; rỗng thì là "(gốc)". */
export function formatPath(path: readonly PropertyKey[]): string {
  return path.length === 0 ? "(gốc)" : path.map(String).join(".");
}

function formatIssue(fileName: string, issue: z.core.$ZodIssue): string {
  return `[${fileName}] ${formatPath(issue.path)}: ${issue.message}`;
}

/** Kiểm tra nội dung JSON (đã parse) của một file trong data/models. */
export function validateModel(fileName: string, data: unknown): ValidationResult {
  const result = LaptopModelSchema.safeParse(data);
  if (!result.success) {
    return { ok: false, errors: result.error.issues.map((i) => formatIssue(fileName, i)) };
  }
  const expectedSlug = fileName.replace(/\.json$/, "");
  if (result.data.slug !== expectedSlug) {
    return {
      ok: false,
      errors: [`[${fileName}] slug: slug "${result.data.slug}" phải trùng tên file ("${expectedSlug}")`],
    };
  }
  return { ok: true, model: result.data };
}

/** Như validateModel nhưng nhận chuỗi JSON thô; lỗi cú pháp JSON cũng thành lỗi kiểm tra. */
export function validateModelText(fileName: string, text: string): ValidationResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (err) {
    return { ok: false, errors: [`[${fileName}] (gốc): JSON không hợp lệ: ${(err as Error).message}`] };
  }
  return validateModel(fileName, data);
}
