import { describe, expect, it } from "vitest";
import { makeCompatModel, setFact } from "../__fixtures__/compat-model";
import { collectFacts } from "../schema";
import type { LaptopModel } from "../types";
import { lowerFirst, lowestConfidence } from "./engine";
import { checkPart, PartSchema, type PartInput } from "./index";

const model = makeCompatModel();

const RAM_OK: PartInput = {
  kind: "ram",
  generation: "DDR4",
  formFactor: "SODIMM",
  capacityGB: 16,
  speedMTs: 3200,
  moduleCount: 2,
};
const SSD_OK: PartInput = {
  kind: "ssd",
  size: "2280",
  protocol: "NVMe",
  pcieGen: 3,
  doubleSided: false,
  slotId: "ssd-2",
};
const WIFI_OK: PartInput = { kind: "wifi", size: "2230", interface: "PCIe", antennaCount: 2 };

const run = (input: PartInput, m: LaptopModel = model) => checkPart(m, PartSchema.parse(input));
const checkOf = (input: PartInput, id: string, m: LaptopModel = model) => {
  const c = run(input, m).checks.find((x) => x.id === id);
  if (!c) throw new Error(`không có điều kiện ${id}`);
  return c;
};

describe("đầu vào linh kiện (Zod)", () => {
  it("SSD NVMe thiếu thế hệ PCIe thì lỗi", () => {
    const r = PartSchema.safeParse({ kind: "ssd", size: "2280", protocol: "NVMe", doubleSided: false });
    expect(r.success).toBe(false);
  });
  it("RAM giữ lại 1 thanh nhưng 0 GB thì lỗi", () => {
    const r = PartSchema.safeParse({ ...RAM_OK, keepInstalled: { count: 1, totalGB: 0 } });
    expect(r.success).toBe(false);
  });
  it("loại linh kiện lạ thì lỗi", () => {
    expect(PartSchema.safeParse({ kind: "gpu" }).success).toBe(false);
  });
});

describe("RAM", () => {
  it("đủ điều kiện và dữ liệu vendor thì lắp được, nhãn vendor", () => {
    const r = run(RAM_OK);
    expect(r.status).toBe("compatible");
    expect(r.confidence).toBe("vendor");
    expect(r.sourceIds).toEqual(["s-vendor"]);
  });
  it("sai thế hệ thì không lắp được", () => {
    expect(run({ ...RAM_OK, generation: "DDR5" }).status).toBe("incompatible");
    expect(checkOf({ ...RAM_OK, generation: "DDR5" }, "ram-generation").status).toBe("fail");
  });
  it("thanh DIMM (PC) thì không lắp được", () => {
    expect(checkOf({ ...RAM_OK, formFactor: "DIMM" }, "ram-form-factor").status).toBe("fail");
  });
  it("thanh lớn hơn mức tối đa mỗi khe thì không lắp được", () => {
    expect(checkOf({ ...RAM_OK, capacityGB: 48, moduleCount: 1 }, "ram-per-slot").status).toBe("fail");
  });
  it("cần nhiều khe hơn máy có thì không lắp được", () => {
    expect(checkOf({ ...RAM_OK, moduleCount: 3, capacityGB: 8 }, "ram-slots").status).toBe("fail");
    const keep = { ...RAM_OK, moduleCount: 2, keepInstalled: { count: 1, totalGB: 8 } };
    expect(checkOf(keep, "ram-slots").status).toBe("fail");
  });
  it("tổng vượt mức tối đa thì không lắp được; RAM hàn được cộng vào tổng", () => {
    expect(checkOf({ ...RAM_OK, capacityGB: 32 }, "ram-total").status).toBe("pass");
    const soldered = setFact(model, ["ram", "solderedGB"], { value: 8 });
    const c = checkOf({ ...RAM_OK, capacityGB: 32 }, "ram-total", soldered);
    expect(c.status).toBe("fail");
    expect(c.reason).toContain("8 GB hàn trên bo");
  });
  it("tốc độ cao hơn hoặc thấp hơn máy hỗ trợ thì có lưu ý", () => {
    expect(run({ ...RAM_OK, speedMTs: 3600 }).status).toBe("caution");
    expect(checkOf({ ...RAM_OK, speedMTs: 3600 }, "ram-speed").reason).toContain("3200 MT/s");
    expect(checkOf({ ...RAM_OK, speedMTs: 2666 }, "ram-speed").status).toBe("caution");
  });
});

describe("SSD", () => {
  it("khe trống, đủ điều kiện thì lắp được", () => {
    const r = run(SSD_OK);
    expect(r.status).toBe("compatible");
    expect(r.slotId).toBe("ssd-2");
  });
  it("sai kích thước hoặc sai giao thức thì không lắp được", () => {
    expect(checkOf({ ...SSD_OK, size: "2242" }, "ssd-size").status).toBe("fail");
    expect(
      checkOf({ ...SSD_OK, slotId: "ssd-1", protocol: "SATA", pcieGen: undefined }, "ssd-protocol").status
    ).toBe("fail");
  });
  it("SSD PCIe Gen 4 trên khe Gen 3 thì có lưu ý", () => {
    const c = checkOf({ ...SSD_OK, pcieGen: 4 }, "ssd-pcie");
    expect(c.status).toBe("caution");
    expect(c.reason).toContain("Gen 3");
  });
  it("SSD SATA không kiểm tra thế hệ PCIe", () => {
    const r = run({ ...SSD_OK, protocol: "SATA", pcieGen: undefined });
    expect(r.checks.map((c) => c.id)).not.toContain("ssd-pcie");
    expect(r.status).toBe("compatible");
  });
  it("SSD hai mặt chip trên khe không hợp thì có lưu ý; SSD một mặt không cần dữ liệu khe", () => {
    expect(checkOf({ ...SSD_OK, doubleSided: true }, "ssd-double-sided").status).toBe("caution");
    const noData = setFact(model, ["storage", "slots", 1, "doubleSidedOk"], {
      value: null,
      confidence: "unverified",
      sourceIds: [],
    });
    expect(run(SSD_OK, noData).status).toBe("compatible");
  });
  it("khe đang có SSD xuất xưởng thì có lưu ý", () => {
    expect(checkOf({ ...SSD_OK, slotId: "ssd-1" }, "ssd-occupied").status).toBe("caution");
  });
  it("không chọn khe thì lấy khe cho kết quả tốt nhất", () => {
    const r = run({ ...SSD_OK, slotId: undefined });
    expect(r.slotId).toBe("ssd-2");
    expect(r.status).toBe("compatible");
  });
  it("khe không tồn tại hoặc máy chưa có dữ liệu khe thì chưa đủ dữ liệu", () => {
    expect(run({ ...SSD_OK, slotId: "ssd-9" }).status).toBe("unknown");
    const noSlots = structuredClone(model);
    noSlots.storage = { slotCount: { value: null, confidence: "unverified", sourceIds: [] }, slots: [] };
    expect(run({ ...SSD_OK, slotId: undefined }, noSlots).status).toBe("unknown");
  });
  it("máy được xác nhận không có khe M.2 thì không lắp được", () => {
    const zero = structuredClone(model);
    zero.storage = { slotCount: { value: 0, confidence: "vendor", sourceIds: ["s-vendor"] }, slots: [] };
    expect(run({ ...SSD_OK, slotId: undefined }, zero).status).toBe("incompatible");
  });
});

describe("Wi-Fi", () => {
  it("đủ điều kiện thì lắp được", () => {
    expect(run(WIFI_OK).status).toBe("compatible");
  });
  it("card hàn trên bo hoặc sai kích thước thì không lắp được", () => {
    expect(
      checkOf(WIFI_OK, "wifi-size", setFact(model, ["wifi", "size"], { value: "soldered" })).status
    ).toBe("fail");
    expect(checkOf({ ...WIFI_OK, size: "1216" }, "wifi-size").status).toBe("fail");
  });
  it("card CNVi trên máy chỉ hỗ trợ PCIe thì không lắp được, và ngược lại", () => {
    expect(checkOf({ ...WIFI_OK, interface: "CNVi" }, "wifi-interface").status).toBe("fail");
    const cnvi = setFact(model, ["wifi", "interface"], { value: "CNVi" });
    expect(checkOf(WIFI_OK, "wifi-interface", cnvi).status).toBe("fail");
  });
  it("máy hỗ trợ cả PCIe và CNVi thì nhận cả hai loại card", () => {
    const both = setFact(model, ["wifi", "interface"], { value: "PCIe+CNVi" });
    expect(checkOf({ ...WIFI_OK, interface: "CNVi" }, "wifi-interface", both).status).toBe("pass");
    expect(checkOf(WIFI_OK, "wifi-interface", both).status).toBe("pass");
  });
  it("BIOS có whitelist thì có lưu ý", () => {
    const wl = setFact(model, ["wifi", "biosWhitelist"], { value: true });
    expect(run(WIFI_OK, wl).status).toBe("caution");
  });
  it("card cần nhiều antenna hơn máy có thì có lưu ý", () => {
    expect(checkOf({ ...WIFI_OK, antennaCount: 3 }, "wifi-antenna").status).toBe("caution");
  });
});

describe("thiếu dữ liệu và dữ liệu chưa xác minh", () => {
  it("thông số null thì điều kiện là chưa đủ dữ liệu, kèm gợi ý tự kiểm tra", () => {
    const m = setFact(model, ["ram", "maxTotalGB"], { value: null, confidence: "unverified", sourceIds: [] });
    const c = checkOf(RAM_OK, "ram-total", m);
    expect(c.status).toBe("unknown");
    expect(c.reason).toContain("tối đa tổng");
    expect(c.hints.length).toBe(1);
    expect(run(RAM_OK, m).status).toBe("unknown");
  });
  it("thông số unverified dù khớp vẫn không cho kết luận lắp được", () => {
    const m = setFact(model, ["ram", "slots"], { confidence: "unverified", sourceIds: [] });
    const c = checkOf(RAM_OK, "ram-slots", m);
    expect(c.status).toBe("unknown");
    expect(c.reason).toContain("Theo dữ liệu chưa xác minh");
  });
  it("thông số unverified mâu thuẫn cũng chỉ cho chưa đủ dữ liệu, không kết luận không lắp được", () => {
    const m = setFact(model, ["ram", "generation"], {
      value: "DDR5",
      confidence: "unverified",
      sourceIds: [],
    });
    expect(run(RAM_OK, m).status).toBe("unknown");
  });
  it("không đạt từ dữ liệu tin cậy được ưu tiên hơn thiếu dữ liệu", () => {
    const m = setFact(model, ["ram", "maxTotalGB"], { value: null, confidence: "unverified", sourceIds: [] });
    expect(run({ ...RAM_OK, generation: "DDR5" }, m).status).toBe("incompatible");
  });
});

describe("nhãn tin cậy của kết quả", () => {
  it("kết quả mang nhãn thấp nhất trong các thông số đã dùng", () => {
    const m = setFact(model, ["ram", "slots"], {
      confidence: "reference",
      sourceIds: ["s-forum", "s-teardown"],
    });
    const r = run(RAM_OK, m);
    expect(r.status).toBe("compatible");
    expect(r.confidence).toBe("reference");
    expect(r.sourceIds.sort()).toEqual(["s-forum", "s-teardown", "s-vendor"]);
  });
  it("lowestConfidence xếp verified > vendor > reference > unverified", () => {
    expect(lowestConfidence(["verified", "vendor"])).toBe("vendor");
    expect(lowestConfidence(["verified", "reference", "vendor"])).toBe("reference");
    expect(lowestConfidence([])).toBe("unverified");
  });
});

describe("hồi quy: không bao giờ trả lắp được khi dữ liệu không đủ", () => {
  const PARTS: PartInput[] = [
    RAM_OK,
    { ...RAM_OK, speedMTs: 3600 },
    { ...RAM_OK, moduleCount: 1, keepInstalled: { count: 1, totalGB: 16 } },
    SSD_OK,
    { ...SSD_OK, slotId: undefined },
    { ...SSD_OK, slotId: "ssd-1", pcieGen: 4, doubleSided: true },
    { ...SSD_OK, protocol: "SATA", pcieGen: undefined },
    WIFI_OK,
    { ...WIFI_OK, antennaCount: 3 },
  ];
  const paths = collectFacts(model)
    .map((f) => f.path)
    .filter((p) => p[0] === "ram" || p[0] === "storage" || p[0] === "wifi");
  const variants = [
    { name: "null", patch: { value: null, confidence: "unverified" as const, sourceIds: [] } },
    { name: "unverified", patch: { confidence: "unverified" as const, sourceIds: [] } },
  ];

  it("có đủ thông số để kiểm tra", () => {
    expect(paths.length).toBeGreaterThan(15);
  });

  for (const path of paths) {
    for (const { name, patch } of variants) {
      it(`${path.join(".")} = ${name}`, () => {
        const m = setFact(model, path, patch);
        const key =
          path[0] === "storage" && path[1] === "slots"
            ? `storage.${m.storage.slots[path[2] as number].id}.${path[3]}`
            : path.join(".");
        for (const part of PARTS) {
          const r = run(part, m);
          const usesFact = r.checks.some((c) => c.facts.some((f) => f.key === key));
          if (usesFact) {
            // Thông số bị hỏng có được dùng → không được kết luận lắp được (kể cả có lưu ý).
            expect(r.status, `${JSON.stringify(part)}`).not.toBe("compatible");
            expect(r.status, `${JSON.stringify(part)}`).not.toBe("caution");
          }
          if (r.status === "compatible" || r.status === "caution") {
            // Kết luận lắp được thì mọi thông số đã dùng phải có giá trị và đã xác minh.
            for (const f of r.checks.flatMap((c) => c.facts)) expect(f.confidence).not.toBe("unverified");
            expect(r.confidence).not.toBe("unverified");
          }
        }
      });
    }
  }
});

describe("dữ liệu Katana thật (data/models)", () => {
  it("với dữ liệu hiện có, không loại linh kiện nào được kết luận lắp được", async () => {
    const { getModel } = await import("../data");
    const katana = await getModel("msi-katana-gf66-11uc");
    expect(katana).not.toBeNull();
    for (const part of [RAM_OK, { ...SSD_OK, slotId: undefined }, WIFI_OK]) {
      const r = run(part, katana!);
      expect(["compatible", "caution"]).not.toContain(r.status);
    }
  });
});

describe("câu chữ trong lý do", () => {
  it("lowerFirst viết thường từ thường nhưng giữ từ viết tắt và tên riêng", () => {
    expect(lowerFirst("Máy dùng DDR4.")).toBe("máy dùng DDR4.");
    expect(lowerFirst("Khe ssd-1 hỗ trợ NVMe.")).toBe("khe ssd-1 hỗ trợ NVMe.");
    expect(lowerFirst("RAM hàn trên bo mạch")).toBe("RAM hàn trên bo mạch");
    expect(lowerFirst("SSD PCIe Gen 4 sẽ chỉ chạy ở Gen 3.")).toBe("SSD PCIe Gen 4 sẽ chỉ chạy ở Gen 3.");
    expect(lowerFirst("PCIe")).toBe("PCIe");
    expect(lowerFirst("Wi-Fi 6")).toBe("Wi-Fi 6");
    expect(lowerFirst("M.2 2280")).toBe("M.2 2280");
    expect(lowerFirst("")).toBe("");
  });

  it("hồi quy: không lý do nào có từ viết tắt bị viết thường chữ đầu (rAM, sSD, pCIe)", () => {
    const broken = /(^|[\s(:,])\p{Ll}\p{Lu}/u;
    const model = makeCompatModel();
    const inputs: PartInput[] = [
      {
        kind: "ram",
        generation: "DDR4",
        formFactor: "SODIMM",
        capacityGB: 16,
        speedMTs: 3200,
        moduleCount: 1,
        keepInstalled: { count: 1, totalGB: 8 },
      },
      {
        kind: "ram",
        generation: "DDR5",
        formFactor: "SODIMM",
        capacityGB: 64,
        speedMTs: 4800,
        moduleCount: 2,
        keepInstalled: { count: 0, totalGB: 0 },
      },
      { kind: "ssd", size: "2280", protocol: "NVMe", pcieGen: 4, doubleSided: true },
      { kind: "ssd", size: "2230", protocol: "SATA", doubleSided: false },
      { kind: "wifi", size: "2230", interface: "PCIe", antennaCount: 2 },
      { kind: "wifi", size: "1216", interface: "CNVi", antennaCount: 3 },
    ];
    // Chạy cả với dữ liệu đầy đủ và với từng thông số bị đổi thành null/unverified, để đi qua mọi nhánh câu chữ.
    const variants: LaptopModel[] = [model];
    for (const { path } of collectFacts(model)) {
      if (path[0] === "layout" || path[0] === "warrantyNotes" || path[0] === "battery") continue;
      variants.push(setFact(model, path, { value: null, confidence: "unverified", sourceIds: [] }));
    }
    for (const m of variants) {
      for (const input of inputs) {
        const result = checkPart(m, PartSchema.parse(input));
        for (const text of [result.reason, ...result.checks.map((c) => c.reason)]) {
          expect(text, text).not.toMatch(broken);
        }
      }
    }
  });
});
