// Kiểm tra dữ liệu model bằng schema Zod: `npm run validate-data`.
// Node chạy trực tiếp file .ts (bỏ phần khai báo kiểu), không cần build.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { validateModelText } from "../lib/validate.ts";

const dir = join(process.cwd(), "data", "models");
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .sort();

if (files.length === 0) {
  console.error("Không tìm thấy file nào trong data/models.");
  process.exit(1);
}

const errors: string[] = [];
for (const file of files) {
  const result = validateModelText(file, readFileSync(join(dir, file), "utf8"));
  if (!result.ok) errors.push(...result.errors);
}

if (errors.length > 0) {
  for (const e of errors) console.error(e);
  console.error(`\n${errors.length} lỗi trong ${files.length} file.`);
  process.exit(1);
}
console.log(`Dữ liệu hợp lệ (${files.length} file).`);
