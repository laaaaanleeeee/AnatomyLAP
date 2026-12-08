import { describe, expect, it } from "vitest";
import { makeValidModel } from "./__fixtures__/model";
import {
  factsForLayoutItem,
  formatDateVi,
  formatFactValue,
  NO_DATA,
  officialDocsFor,
  upgradeSections,
} from "./model-view";
import { LaptopModelSchema } from "./schema";

const model = LaptopModelSchema.parse(makeValidModel());

describe("formatFactValue", () => {
  it("null luôn hiển thị là chưa có dữ liệu", () => {
    expect(formatFactValue(null)).toBe(NO_DATA);
  });

  it("định dạng boolean, mảng và đơn vị", () => {
    expect(formatFactValue(true)).toBe("Có");
    expect(formatFactValue(false)).toBe("Không");
    expect(formatFactValue(["2242", "2280"])).toBe("2242, 2280");
    expect(formatFactValue(32, (v) => `${String(v)} GB`)).toBe("32 GB");
  });
});

describe("factsForLayoutItem", () => {
  const byId = (id: string) => model.layout.find((l) => l.id === id)!;

  it("khe SSD hiển thị thông số của đúng khe, tổng số khe và vị trí", () => {
    const labels = factsForLayoutItem(model, byId("ssd-1")).map((r) => r.label);
    expect(labels).toEqual([
      "Kích thước hỗ trợ",
      "Giao thức",
      "Thế hệ PCIe",
      "Hỗ trợ SSD hai mặt chip",
      "Đang lắp sẵn SSD",
      "Tổng số khe M.2 của máy",
      "Vị trí trên sơ đồ",
    ]);
  });

  it("thông số null hiển thị chưa có dữ liệu và giữ nhãn unverified", () => {
    const row = factsForLayoutItem(model, byId("ram-1")).find((r) => r.key === "ram.supportedSpeedMTs")!;
    expect(row.display).toBe(NO_DATA);
    expect(row.fact.confidence).toBe("unverified");
  });

  it("vị trí unverified không được ghi là theo nguồn", () => {
    const pos = (id: string) =>
      factsForLayoutItem(model, byId(id)).find((r) => r.label === "Vị trí trên sơ đồ")!;
    expect(pos("wifi").display).toBe("Ước lượng, chưa có nguồn xác nhận");
    expect(pos("ram-1").display).toBe("Minh họa theo nguồn");
    expect(pos("ssd-1").display).toBe(NO_DATA);
  });

  it("linh kiện chỉ hiển thị (mainboard) chỉ có dòng vị trí", () => {
    expect(factsForLayoutItem(model, byId("mainboard")).map((r) => r.label)).toEqual(["Vị trí trên sơ đồ"]);
  });
});

describe("upgradeSections", () => {
  const sections = upgradeSections(model);
  const byId = (id: string) => sections.find((s) => s.id === id)!;

  it("có đúng ba mục RAM, SSD M.2, Wi-Fi theo thứ tự", () => {
    expect(sections.map((s) => s.title)).toEqual(["RAM", "SSD M.2", "Card Wi-Fi"]);
  });

  it("mục SSD có nhóm chung và một nhóm cho mỗi khe đã biết", () => {
    const storage = byId("storage");
    expect(storage.groups.map((g) => g.heading)).toEqual([null, "Khe M.2 thứ 1"]);
    expect(storage.groups[1].rows.map((r) => r.key)).toContain("storage.ssd-1.pcieGen");
  });

  it("chưa biết khe nào thì mục SSD chỉ còn dòng tổng số khe", () => {
    const raw = makeValidModel();
    raw.storage.slots = [];
    raw.layout = raw.layout.filter((l) => l.kind !== "ssd");
    const storage = upgradeSections(LaptopModelSchema.parse(raw)).find((s) => s.id === "storage")!;
    expect(storage.groups).toHaveLength(1);
    expect(storage.groups[0].rows.map((r) => r.key)).toEqual(["storage.slotCount"]);
  });

  it("giá trị null hiển thị chưa có dữ liệu, giữ nhãn unverified", () => {
    const row = byId("ram").groups[0].rows.find((r) => r.key === "ram.supportedSpeedMTs")!;
    expect(row.display).toBe(NO_DATA);
    expect(row.fact.confidence).toBe("unverified");
  });

  it("giá trị unverified nhưng khác null vẫn giữ nhãn unverified để giao diện cảnh báo", () => {
    const raw = makeValidModel();
    raw.ram.slots = { value: 2, confidence: "unverified", sourceIds: ["s-forum"] };
    const row = upgradeSections(LaptopModelSchema.parse(raw))[0].groups[0].rows.find(
      (r) => r.key === "ram.slots"
    )!;
    expect(row.display).toBe("2");
    expect(row.fact.confidence).toBe("unverified");
  });

  it("đếm số thông số theo nhãn tin cậy", () => {
    expect(byId("ram").confidenceCounts).toEqual({ verified: 1, vendor: 4, reference: 1, unverified: 1 });
    expect(byId("wifi").confidenceCounts).toEqual({ verified: 0, vendor: 0, reference: 2, unverified: 2 });
  });

  it("tài liệu chính thức chỉ gồm nguồn vendor-doc mà mục đã dùng", () => {
    expect(byId("ram").officialDocs.map((s) => s.id)).toEqual(["s-vendor"]);
    expect(byId("wifi").officialDocs).toEqual([]);
  });
});

describe("officialDocsFor", () => {
  it("bỏ trùng và bỏ nguồn không phải vendor-doc", () => {
    const raw = makeValidModel();
    raw.sources.push({ id: "s-other", title: "Ghi chú khác", kind: "other" });
    raw.ram.slots.sourceIds = ["s-forum", "s-teardown", "s-other"];
    const m = LaptopModelSchema.parse(raw);
    const rowList = upgradeSections(m)[0].groups[0].rows;
    expect(officialDocsFor(m, rowList).map((s) => s.id)).toEqual(["s-vendor"]);
  });

  it("không có thông số nào thì không có tài liệu", () => {
    expect(officialDocsFor(model, [])).toEqual([]);
  });
});

describe("formatDateVi", () => {
  it("đổi ngày ISO sang dd/mm/yyyy", () => {
    expect(formatDateVi("2026-12-04")).toBe("04/12/2026");
  });

  it("giữ nguyên chuỗi không đúng dạng", () => {
    expect(formatDateVi("12/2026")).toBe("12/2026");
  });
});
