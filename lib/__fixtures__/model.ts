/**
 * Model mẫu hợp lệ cho test: có đủ 4 nhãn tin cậy và mọi loại ràng buộc.
 * Mỗi lần gọi trả về một bản sao mới để test sửa thoải mái.
 * Dữ liệu là giả lập cho test, không phải thông số của máy thật.
 */
import type { z } from "zod";
import type { LaptopModelSchema } from "../schema";

type ModelInput = z.input<typeof LaptopModelSchema>;

const nul = () => ({ value: null, confidence: "unverified" as const, sourceIds: [] as string[] });

export function makeValidModel(): ModelInput {
  return {
    slug: "test-brand-series-x1",
    brand: "TestBrand",
    series: "Series",
    modelCode: "X1",
    sku: "X1-001",
    ram: {
      generation: { value: "DDR4", confidence: "vendor", sourceIds: ["s-vendor"] },
      formFactor: { value: "SODIMM", confidence: "vendor", sourceIds: ["s-vendor"] },
      slots: { value: 2, confidence: "reference", sourceIds: ["s-forum", "s-teardown"] },
      solderedGB: {
        value: 0,
        confidence: "verified",
        sourceIds: ["s-own"],
        verifiedBy: "Chủ máy",
        verifiedAt: "2026-12-01",
      },
      maxPerSlotGB: { value: 32, confidence: "vendor", sourceIds: ["s-vendor"] },
      maxTotalGB: { value: 64, confidence: "vendor", sourceIds: ["s-vendor"] },
      supportedSpeedMTs: nul(),
    },
    storage: {
      slotCount: { value: 2, confidence: "reference", sourceIds: ["s-forum", "s-teardown"] },
      slots: [
        {
          id: "ssd-1",
          sizes: { value: ["2280"], confidence: "vendor", sourceIds: ["s-vendor"] },
          protocols: { value: ["NVMe"], confidence: "vendor", sourceIds: ["s-vendor"] },
          pcieGen: { value: 3, confidence: "vendor", sourceIds: ["s-vendor"] },
          doubleSidedOk: nul(),
          occupiedByDefault: { value: true, confidence: "reference", sourceIds: ["s-forum", "s-teardown"] },
        },
      ],
    },
    wifi: {
      size: { value: "2230", confidence: "reference", sourceIds: ["s-forum", "s-teardown"] },
      interface: { value: "PCIe", confidence: "reference", sourceIds: ["s-forum", "s-teardown"] },
      biosWhitelist: { ...nul(), note: "Nguồn A nói có, nguồn B nói không." },
      antennaCount: nul(),
    },
    battery: { capacityWh: { value: 53.5, confidence: "vendor", sourceIds: ["s-vendor"] } },
    layout: [
      {
        id: "mainboard",
        kind: "mainboard",
        position: { value: [0, 0], confidence: "unverified", sourceIds: [] },
        size: [3, 0.1, 2],
        layer: 0,
      },
      {
        id: "ram-1",
        kind: "ram",
        position: { value: [0.2, -0.3], confidence: "reference", sourceIds: ["s-forum", "s-teardown"] },
        size: [0.7, 0.05, 0.3],
        layer: 1,
      },
      {
        id: "ram-2",
        kind: "ram",
        position: { value: [0.2, -0.6], confidence: "reference", sourceIds: ["s-forum", "s-teardown"] },
        size: [0.7, 0.05, 0.3],
        layer: 1,
      },
      { id: "ssd-1", kind: "ssd", position: nul(), size: [0.8, 0.04, 0.22], layer: 1 },
      {
        id: "wifi",
        kind: "wifi",
        position: { value: [-1.2, 0.5], confidence: "unverified", sourceIds: [] },
        size: [0.3, 0.03, 0.22],
        layer: 1,
      },
    ],
    warrantyNotes: {
      value: "Tem bảo hành ở ốc góc phải.",
      confidence: "reference",
      sourceIds: ["s-forum", "s-teardown"],
    },
    sources: [
      {
        id: "s-vendor",
        title: "Trang thông số của hãng",
        kind: "vendor-doc",
        url: "https://example.com/spec",
        accessedAt: "2026-12-01",
      },
      { id: "s-forum", title: "Bài forum", kind: "forum", url: "https://example.com/forum" },
      { id: "s-teardown", title: "Bài teardown", kind: "teardown", url: "https://example.com/teardown" },
      { id: "s-own", title: "Ảnh chụp HWiNFO", kind: "own-reading" },
    ],
    lastUpdated: "2026-12-04",
  };
}

export type TestModel = ModelInput;
