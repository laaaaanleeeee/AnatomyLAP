import { describe, expect, it } from "vitest";
import { makeValidModel } from "./__fixtures__/model";
import { buildDiagram, firstItemForSection, footprint } from "./diagram";
import { LaptopModelSchema } from "./schema";

const parse = (raw = makeValidModel()) => LaptopModelSchema.parse(raw);
const model = parse();
const item = (m: typeof model, id: string) => m.layout.find((l) => l.id === id)!;

describe("footprint", () => {
  it("RAM vẽ theo chuẩn SODIMM 69,6 × 30 mm, nằm ngang theo size trong dữ liệu", () => {
    const f = footprint(model, item(model, "ram-1"));
    expect(f.w).toBeCloseTo(0.696);
    expect(f.h).toBeCloseTo(0.3);
    expect(f.sizeNote).toContain("SODIMM");
  });

  it("khối dọc khi size trong dữ liệu sâu hơn rộng", () => {
    const raw = makeValidModel();
    raw.layout.find((l) => l.id === "ram-1")!.size = [0.3, 0.05, 0.7];
    const m = parse(raw);
    const f = footprint(m, item(m, "ram-1"));
    expect(f.w).toBeCloseTo(0.3);
    expect(f.h).toBeCloseTo(0.696);
  });

  it("chuẩn module RAM chưa có dữ liệu thì nói rõ là vẽ minh họa", () => {
    const raw = makeValidModel();
    raw.ram.formFactor = { value: null, confidence: "unverified", sourceIds: [] };
    const m = parse(raw);
    expect(footprint(m, item(m, "ram-1")).sizeNote).toContain("chưa có dữ liệu");
  });

  it("SSD dùng kích thước dài nhất mà khe hỗ trợ", () => {
    const raw = makeValidModel();
    raw.storage.slots[0].sizes.value = ["2242", "2280"];
    const m = parse(raw);
    const f = footprint(m, item(m, "ssd-1"));
    expect(f.w).toBeCloseTo(0.8);
    expect(f.h).toBeCloseTo(0.22);
    expect(f.sizeNote).toContain("2280");
  });

  it("SSD chưa biết kích thước khe: vẽ 2280 minh họa và nói rõ thiếu dữ liệu", () => {
    const raw = makeValidModel();
    raw.storage.slots[0].sizes = { value: null, confidence: "unverified", sourceIds: [] };
    const m = parse(raw);
    const f = footprint(m, item(m, "ssd-1"));
    expect(f.w).toBeCloseTo(0.8);
    expect(f.sizeNote).toContain("chưa có dữ liệu");
  });

  it("Wi-Fi 2230 theo chuẩn; chưa biết kích thước thì ghi là minh họa", () => {
    const f = footprint(model, item(model, "wifi"));
    expect([f.w, f.h].sort()).toEqual([0.22, 0.3]);
    const raw = makeValidModel();
    raw.wifi.size = { value: null, confidence: "unverified", sourceIds: [] };
    const m = parse(raw);
    expect(footprint(m, item(m, "wifi")).sizeNote).toContain("chưa có dữ liệu");
  });

  it("Wi-Fi 1216 dùng kích thước 12 × 16 mm", () => {
    const raw = makeValidModel();
    raw.wifi.size.value = "1216";
    const m = parse(raw);
    const f = footprint(m, item(m, "wifi"));
    expect([f.w, f.h].sort()).toEqual([0.12, 0.16]);
  });

  it("linh kiện không có chuẩn (mainboard) vẽ theo size trong dữ liệu", () => {
    const f = footprint(model, item(model, "mainboard"));
    expect([f.w, f.h]).toEqual([3, 2]);
  });
});

describe("buildDiagram", () => {
  const d = buildDiagram(model);

  it("linh kiện không có vị trí không được vẽ mà liệt kê riêng", () => {
    expect(d.unplaced.map((l) => l.id)).toEqual(["ssd-1"]);
    expect(d.blocks.map((b) => b.item.id)).not.toContain("ssd-1");
  });

  it("vị trí là tâm khối", () => {
    const ram = d.blocks.find((b) => b.item.id === "ram-1")!;
    expect(ram.x + ram.w / 2).toBeCloseTo(0.2);
    expect(ram.y + ram.h / 2).toBeCloseTo(-0.3);
  });

  it("vị trí unverified được đánh dấu chưa chắc chắn, reference thì không", () => {
    expect(d.blocks.find((b) => b.item.id === "wifi")!.uncertain).toBe(true);
    expect(d.blocks.find((b) => b.item.id === "ram-1")!.uncertain).toBe(false);
  });

  it("sắp theo tầng tăng dần", () => {
    const layers = d.blocks.map((b) => b.item.layer);
    expect(layers).toEqual([...layers].sort((a, b) => a - b));
  });

  it("viewBox bao trọn mọi khối", () => {
    const [x, y, w, h] = d.viewBox;
    for (const b of d.blocks) {
      expect(b.x).toBeGreaterThanOrEqual(x);
      expect(b.y).toBeGreaterThanOrEqual(y);
      expect(b.x + b.w).toBeLessThanOrEqual(x + w);
      expect(b.y + b.h).toBeLessThanOrEqual(y + h);
    }
  });

  it("nắp lưng chỉ vẽ viền", () => {
    const raw = makeValidModel();
    raw.layout.push({
      id: "back-cover",
      kind: "back-cover",
      position: { value: [0, 0], confidence: "unverified", sourceIds: [] },
      size: [3.6, 0.08, 2.4],
      layer: 5,
    });
    const cover = buildDiagram(parse(raw)).blocks.find((b) => b.item.id === "back-cover")!;
    expect(cover.outline).toBe(true);
  });

  it("không có vị trí nào thì vẫn trả sơ đồ rỗng hợp lệ", () => {
    const raw = makeValidModel();
    raw.layout = raw.layout.map((l) => ({
      ...l,
      position: { value: null, confidence: "unverified" as const, sourceIds: [] },
    }));
    const empty = buildDiagram(parse(raw));
    expect(empty.blocks).toEqual([]);
    expect(empty.unplaced).toHaveLength(raw.layout.length);
  });
});

describe("firstItemForSection", () => {
  it("tìm khối đầu tiên của mục trong bảng nâng cấp", () => {
    expect(firstItemForSection(model, "ram")?.id).toBe("ram-1");
    expect(firstItemForSection(model, "storage")?.id).toBe("ssd-1");
    expect(firstItemForSection(model, "wifi")?.id).toBe("wifi");
  });

  it("model chưa có khối nào của mục thì trả null", () => {
    const raw = makeValidModel();
    raw.layout = raw.layout.filter((l) => l.kind !== "wifi");
    expect(firstItemForSection(parse(raw), "wifi")).toBeNull();
  });
});
