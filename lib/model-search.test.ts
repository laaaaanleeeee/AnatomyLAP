import { describe, expect, it } from "vitest";
import { matchesQuery, modelDisplayName, normalizeSearchText, searchModels } from "./model-search";

const katana = { brand: "MSI", series: "Katana GF66", modelCode: "11UC", sku: "11UC-676VN" };
const legion = { brand: "Lenovo", series: "Legion 5", modelCode: "15ACH6H" };

describe("normalizeSearchText", () => {
  it("bỏ dấu tiếng Việt, chữ đ và hoa thường", () => {
    expect(normalizeSearchText("Đồ Họa Máy")).toBe("do hoa may");
  });

  it("gom ký tự đặc biệt thành một khoảng trắng", () => {
    expect(normalizeSearchText("  11UC-676VN  ")).toBe("11uc 676vn");
  });
});

describe("matchesQuery", () => {
  it("truy vấn rỗng khớp mọi model", () => {
    expect(matchesQuery(katana, "")).toBe(true);
    expect(matchesQuery(katana, "   ")).toBe(true);
  });

  it("khớp theo hãng, dòng, mã model và SKU, không phân biệt hoa thường", () => {
    expect(matchesQuery(katana, "msi")).toBe(true);
    expect(matchesQuery(katana, "katana 11uc")).toBe(true);
    expect(matchesQuery(katana, "676vn")).toBe(true);
  });

  it("khớp khi người dùng viết liền hoặc tách rời", () => {
    expect(matchesQuery(katana, "katanagf66")).toBe(true);
    expect(matchesQuery(katana, "11uc676")).toBe(true);
  });

  it("mọi từ đều phải khớp", () => {
    expect(matchesQuery(katana, "msi legion")).toBe(false);
  });

  it("model không có SKU vẫn tìm được", () => {
    expect(matchesQuery(legion, "legion 5")).toBe(true);
  });
});

describe("searchModels", () => {
  it("lọc danh sách và giữ nguyên thứ tự", () => {
    expect(searchModels([katana, legion], "5")).toEqual([legion]);
    expect(searchModels([katana, legion], "")).toEqual([katana, legion]);
    expect(searchModels([katana, legion], "asus")).toEqual([]);
  });
});

describe("modelDisplayName", () => {
  it("ghép hãng, dòng và mã model", () => {
    expect(modelDisplayName(katana)).toBe("MSI Katana GF66 11UC");
  });
});
