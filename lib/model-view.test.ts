import { describe, expect, it } from "vitest";
import { makeValidModel } from "./__fixtures__/model";
import { factsForLayoutItem, formatFactValue, NO_DATA } from "./model-view";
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

  it("linh kiện chỉ hiển thị (mainboard) chỉ có dòng vị trí", () => {
    expect(factsForLayoutItem(model, byId("mainboard")).map((r) => r.label)).toEqual(["Vị trí trên sơ đồ"]);
  });
});
