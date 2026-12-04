import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { makeValidModel } from "./__fixtures__/model";
import { formatPath, validateModel, validateModelText } from "./validate";

const FILE = "test-brand-series-x1.json";

describe("validateModel", () => {
  it("model hợp lệ trả về model đã parse", () => {
    const r = validateModel(FILE, makeValidModel());
    expect(r.ok).toBe(true);
  });

  it("thông báo lỗi chỉ rõ file và đường dẫn trường", () => {
    const m = makeValidModel();
    m.ram.generation.sourceIds = ["s-forum"];
    const r = validateModel(FILE, m);
    expect(r).toEqual({
      ok: false,
      errors: [`[${FILE}] ram.generation.confidence: nhãn "vendor" cần ít nhất một nguồn loại vendor-doc`],
    });
  });

  it("gom tất cả lỗi, không dừng ở lỗi đầu tiên", () => {
    const m = makeValidModel();
    m.ram.generation.sourceIds = ["s-forum"];
    m.wifi.size.sourceIds = ["s-forum"];
    const r = validateModel(FILE, m);
    expect(r.ok ? 0 : r.errors.length).toBe(2);
  });

  it("slug khác tên file thì lỗi", () => {
    const r = validateModel("ten-khac.json", makeValidModel());
    expect(r.ok).toBe(false);
    expect(r.ok ? "" : r.errors[0]).toMatch(/^\[ten-khac\.json\] slug: /);
  });

  it("JSON sai cú pháp thành lỗi kiểm tra, không làm sập script", () => {
    const r = validateModelText(FILE, "{ slug: ");
    expect(r.ok).toBe(false);
    expect(r.ok ? "" : r.errors[0]).toContain("JSON không hợp lệ");
  });

  it("formatPath nối đường dẫn bằng dấu chấm", () => {
    expect(formatPath(["storage", "slots", 0, "pcieGen"])).toBe("storage.slots.0.pcieGen");
    expect(formatPath([])).toBe("(gốc)");
  });
});

describe("dữ liệu thật trong data/models", () => {
  const dir = path.join(process.cwd(), "data", "models");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

  it("có ít nhất một file", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)("%s hợp lệ", (file) => {
    const r = validateModelText(file, readFileSync(path.join(dir, file), "utf8"));
    expect(r.ok ? [] : r.errors).toEqual([]);
  });
});
