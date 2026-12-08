import { describe, expect, it } from "vitest";
import { makeValidModel, type TestModel } from "./__fixtures__/model";
import { LaptopModelSchema } from "./schema";

/** Danh sách "đường.dẫn: thông báo" của các lỗi; rỗng nếu hợp lệ. */
function issuesOf(model: unknown): string[] {
  const r = LaptopModelSchema.safeParse(model);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
}

/** Đường dẫn các lỗi. */
function pathsOf(model: unknown): string[] {
  const r = LaptopModelSchema.safeParse(model);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
}

function edit(fn: (m: TestModel) => void): TestModel {
  const m = makeValidModel();
  fn(m);
  return m;
}

describe("model hợp lệ", () => {
  it("model mẫu có đủ 4 nhãn tin cậy thì parse được", () => {
    expect(issuesOf(makeValidModel())).toEqual([]);
  });

  it("model không có khe M.2, không có nguồn, không có layout vẫn hợp lệ nếu mọi thứ là unverified", () => {
    const m = edit((m) => {
      const nul = { value: null, confidence: "unverified" as const, sourceIds: [] as string[] };
      for (const k of Object.keys(m.ram)) (m.ram as Record<string, unknown>)[k] = { ...nul };
      m.storage = { slotCount: { ...nul }, slots: [] };
      for (const k of Object.keys(m.wifi)) (m.wifi as Record<string, unknown>)[k] = { ...nul };
      m.battery.capacityWh = { ...nul } as never;
      m.warrantyNotes = { ...nul } as never;
      m.layout = [];
      m.sources = [];
    });
    expect(issuesOf(m)).toEqual([]);
  });
});

describe("ràng buộc của từng thông số (Fact)", () => {
  it("giá trị null mà nhãn khác unverified thì lỗi", () => {
    const m = edit((m) => {
      m.ram.slots = { value: null, confidence: "vendor", sourceIds: ["s-vendor"] } as never;
    });
    expect(pathsOf(m)).toEqual(["ram.slots.confidence"]);
  });

  it("nhãn verified thiếu verifiedBy và verifiedAt thì lỗi ở cả hai trường", () => {
    const m = edit((m) => {
      delete (m.ram.solderedGB as Partial<typeof m.ram.solderedGB>).verifiedBy;
      delete (m.ram.solderedGB as Partial<typeof m.ram.solderedGB>).verifiedAt;
    });
    expect(pathsOf(m)).toEqual(["ram.solderedGB.verifiedBy", "ram.solderedGB.verifiedAt"]);
  });

  it("sourceIds bị trùng thì lỗi", () => {
    const m = edit((m) => {
      m.ram.generation.sourceIds = ["s-vendor", "s-vendor"];
    });
    expect(pathsOf(m)).toEqual(["ram.generation.sourceIds"]);
  });

  it("giá trị ngoài danh sách cho phép thì lỗi ở .value", () => {
    const m = edit((m) => {
      m.ram.generation.value = "DDR3" as never; // cố ý sai để kiểm tra
    });
    expect(pathsOf(m)).toEqual(["ram.generation.value"]);
  });

  it("số âm hoặc số lẻ ở trường số nguyên thì lỗi", () => {
    const m = edit((m) => {
      m.ram.maxTotalGB.value = -8;
      m.storage.slots[0].pcieGen.value = 3.5;
    });
    expect(pathsOf(m)).toEqual(["ram.maxTotalGB.value", "storage.slots.0.pcieGen.value"]);
  });

  it("mảng giá trị rỗng thì lỗi", () => {
    const m = edit((m) => {
      m.storage.slots[0].sizes.value = [];
    });
    expect(pathsOf(m)).toEqual(["storage.slots.0.sizes.value"]);
  });

  it("ngày sai định dạng thì lỗi", () => {
    const m = edit((m) => {
      m.ram.solderedGB.verifiedAt = "01/12/2026";
      m.lastUpdated = "hôm nay";
    });
    expect(pathsOf(m)).toEqual(["ram.solderedGB.verifiedAt", "lastUpdated"]);
  });

  it("trường lạ (gõ sai tên) thì lỗi, không âm thầm bỏ qua", () => {
    const m = edit((m) => {
      (m.ram as Record<string, unknown>).maxTotalGb = m.ram.maxTotalGB;
    });
    expect(pathsOf(m)).toEqual(["ram"]);
    expect(issuesOf(m)[0]).toContain("maxTotalGb");
  });
});

describe("nguồn (sources)", () => {
  it("nguồn vendor-doc, forum, teardown, video thiếu url thì lỗi", () => {
    const m = edit((m) => {
      delete (m.sources[0] as { url?: string }).url;
      delete (m.sources[1] as { url?: string }).url;
    });
    expect(pathsOf(m)).toEqual(["sources.0.url", "sources.1.url"]);
  });

  it("nguồn own-reading không cần url", () => {
    expect(makeValidModel().sources[3]).not.toHaveProperty("url");
    expect(issuesOf(makeValidModel())).toEqual([]);
  });

  it("id nguồn bị trùng thì lỗi", () => {
    const m = edit((m) => {
      m.sources.push({ ...m.sources[1] });
    });
    expect(pathsOf(m)).toEqual(["sources.1.id", "sources.4.id"]);
  });

  it("sourceIds trỏ tới nguồn không tồn tại thì lỗi", () => {
    const m = edit((m) => {
      m.wifi.size.sourceIds = ["s-forum", "khong-co"];
    });
    expect(pathsOf(m)).toContain("wifi.size.sourceIds.1");
  });
});

describe("điều kiện của nhãn tin cậy (SPEC 4.2)", () => {
  it("vendor không có nguồn vendor-doc thì lỗi", () => {
    const m = edit((m) => {
      m.ram.generation.sourceIds = ["s-forum"];
    });
    expect(pathsOf(m)).toEqual(["ram.generation.confidence"]);
  });

  it("reference chỉ có 1 nguồn thì lỗi", () => {
    const m = edit((m) => {
      m.wifi.size.sourceIds = ["s-forum"];
    });
    expect(pathsOf(m)).toEqual(["wifi.size.confidence"]);
    expect(issuesOf(m)[0]).toContain("đang có 1");
  });

  it("reference có 2 nguồn nhưng 1 nguồn không tồn tại thì lỗi cả hai", () => {
    const m = edit((m) => {
      m.wifi.size.sourceIds = ["s-forum", "khong-co"];
    });
    expect(pathsOf(m)).toEqual(["wifi.size.sourceIds.1", "wifi.size.confidence"]);
  });

  it("verified không có nguồn nào thì lỗi", () => {
    const m = edit((m) => {
      m.ram.solderedGB.sourceIds = [];
    });
    expect(pathsOf(m)).toEqual(["ram.solderedGB.confidence"]);
  });

  it("vị trí trong layout cũng phải tuân theo điều kiện nhãn", () => {
    const m = edit((m) => {
      m.layout[1].position.sourceIds = ["s-forum"];
    });
    expect(pathsOf(m)).toEqual(["layout.1.position.confidence"]);
  });
});

describe("khe M.2 và layout", () => {
  it("số khe liệt kê nhiều hơn slotCount thì lỗi", () => {
    const m = edit((m) => {
      m.storage.slotCount.value = 0;
    });
    expect(pathsOf(m)).toEqual(["storage.slots"]);
  });

  it("id khe M.2 bị trùng thì lỗi", () => {
    const m = edit((m) => {
      m.storage.slots.push({ ...m.storage.slots[0] });
    });
    expect(pathsOf(m)).toEqual(["storage.slots.0.id", "storage.slots.1.id"]);
  });

  it("id layout bị trùng thì lỗi", () => {
    const m = edit((m) => {
      m.layout[2].id = "ram-1";
    });
    expect(pathsOf(m)).toEqual(["layout.1.id", "layout.2.id"]);
  });

  it("layout ssd không khớp khe nào, và khe không có vị trí, thì lỗi", () => {
    const m = edit((m) => {
      m.layout[3].id = "ssd-9";
    });
    expect(pathsOf(m)).toEqual(["layout.3.id", "storage.slots.0.id"]);
  });

  it("số khối RAM trong layout nhiều hơn ram.slots thì lỗi", () => {
    const m = edit((m) => {
      m.ram.slots.value = 1;
    });
    expect(pathsOf(m)).toEqual(["layout"]);
  });

  it("chưa biết số khe RAM thì không giới hạn số khối RAM", () => {
    const m = edit((m) => {
      m.ram.slots = { value: null, confidence: "unverified", sourceIds: [] } as never;
    });
    expect(issuesOf(m)).toEqual([]);
  });
});
