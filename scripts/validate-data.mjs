// Kiểm tra nhanh dữ liệu model: chạy `npm run validate-data`
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "data", "models");
const LEVELS = ["verified", "vendor", "reference", "unverified"];
let errors = 0;

for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const m = JSON.parse(readFileSync(join(dir, file), "utf8"));
  const sourceIds = new Set((m.sources ?? []).map((s) => s.id));
  const err = (msg) => {
    console.error(`[${file}] ${msg}`);
    errors++;
  };

  if (!m.slug) err("thiếu slug");
  for (const c of m.components ?? []) {
    if (!LEVELS.includes(c.confidence)) err(`${c.id}: confidence không hợp lệ`);
    if (c.confidence !== "unverified" && (c.sourceIds ?? []).length === 0) {
      err(`${c.id}: nhãn ${c.confidence} nhưng không có nguồn`);
    }
    for (const id of c.sourceIds ?? []) {
      if (!sourceIds.has(id)) err(`${c.id}: nguồn "${id}" không tồn tại`);
    }
  }
}

if (errors) {
  console.error(`\n${errors} lỗi.`);
  process.exit(1);
}
console.log("Dữ liệu hợp lệ.");
