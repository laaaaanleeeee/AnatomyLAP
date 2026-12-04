/**
 * Kiểm tra bộ màu nhãn tin cậy và trạng thái tương thích trong app/globals.css
 * đạt tương phản WCAG AA (≥ 4.5:1) ở cả giao diện sáng và tối.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(path.join(process.cwd(), "app", "globals.css"), "utf8");

const CONFIDENCE = ["verified", "vendor", "reference", "unverified"];
const COMPAT = ["compatible", "caution", "incompatible", "unknown"];
const MIN_RATIO = 4.5;

function readVars(block: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) vars[m[1]] = m[2].toLowerCase();
  return vars;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const darkStart = css.indexOf("@media (prefers-color-scheme: dark)");
const light = readVars(css.slice(css.indexOf(":root"), darkStart));
const dark = { ...light, ...readVars(css.slice(darkStart, css.indexOf("}\n}", darkStart))) };

const tokens = [...CONFIDENCE.map((k) => `conf-${k}`), ...COMPAT.map((k) => `compat-${k}`)];

describe.each([
  ["sáng", light],
  ["tối", dark],
])("bộ màu trạng thái — giao diện %s", (_name, vars) => {
  it.each(tokens)("%s đủ tương phản trên nền nhãn và nền trang", (token) => {
    const fg = vars[`${token}-fg`];
    const bg = vars[`${token}-bg`];
    expect(fg, `thiếu --${token}-fg`).toBeDefined();
    expect(bg, `thiếu --${token}-bg`).toBeDefined();
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(MIN_RATIO);
    expect(contrast(fg, vars.paper)).toBeGreaterThanOrEqual(MIN_RATIO);
  });
});
