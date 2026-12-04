import { promises as fs } from "node:fs";
import path from "node:path";
import type { LaptopModel } from "./types";

const MODELS_DIR = path.join(process.cwd(), "data", "models");

export async function listModels(): Promise<LaptopModel[]> {
  const files = (await fs.readdir(MODELS_DIR)).filter((f) => f.endsWith(".json"));
  const models = await Promise.all(
    files.map(async (f) => {
      const raw = await fs.readFile(path.join(MODELS_DIR, f), "utf8");
      return JSON.parse(raw) as LaptopModel;
    })
  );
  return models.sort((a, b) => a.slug.localeCompare(b.slug));
}

export async function getModel(slug: string): Promise<LaptopModel | null> {
  const models = await listModels();
  return models.find((m) => m.slug === slug) ?? null;
}
