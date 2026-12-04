import { promises as fs } from "node:fs";
import path from "node:path";
import type { LaptopModel } from "./types.ts";
import { validateModelText } from "./validate.ts";

const MODELS_DIR = path.join(process.cwd(), "data", "models");

/**
 * Đọc và kiểm tra mọi model. Dữ liệu sai quy định thì ném lỗi, nên `next build` dừng lại
 * với cùng thông báo như `npm run validate-data`.
 */
export async function listModels(): Promise<LaptopModel[]> {
  const files = (await fs.readdir(MODELS_DIR)).filter((f) => f.endsWith(".json")).sort();
  const errors: string[] = [];
  const models: LaptopModel[] = [];
  for (const file of files) {
    const result = validateModelText(file, await fs.readFile(path.join(MODELS_DIR, file), "utf8"));
    if (result.ok) models.push(result.model);
    else errors.push(...result.errors);
  }
  if (errors.length > 0) {
    throw new Error(`Dữ liệu model không hợp lệ (${errors.length} lỗi):\n${errors.join("\n")}`);
  }
  return models;
}

export async function getModel(slug: string): Promise<LaptopModel | null> {
  const models = await listModels();
  return models.find((m) => m.slug === slug) ?? null;
}
