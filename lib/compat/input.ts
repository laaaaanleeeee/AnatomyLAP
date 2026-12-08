/**
 * Schema Zod cho thông số linh kiện người dùng muốn lắp.
 * Dùng chung cho form kiểm tra (F4) và bước trích xuất của trợ lý AI (F9).
 */
import { z } from "zod";

const positiveInt = z.int().positive();

export const RamPartSchema = z
  .strictObject({
    kind: z.literal("ram"),
    generation: z.enum(["DDR4", "DDR5"]),
    formFactor: z.enum(["SODIMM", "DIMM"]),
    /** Dung lượng mỗi thanh. */
    capacityGB: positiveInt,
    speedMTs: positiveInt,
    /** Số thanh định mua. */
    moduleCount: z.int().min(1).max(4),
    /** RAM đang lắp mà người dùng giữ lại (không tháo ra). */
    keepInstalled: z
      .strictObject({ count: z.int().min(0).max(3), totalGB: z.int().min(0) })
      .default({ count: 0, totalGB: 0 }),
  })
  .superRefine((p, ctx) => {
    const { count, totalGB } = p.keepInstalled;
    if ((count === 0) !== (totalGB === 0)) {
      ctx.addIssue({
        code: "custom",
        path: ["keepInstalled"],
        message: "số thanh giữ lại và tổng dung lượng giữ lại phải cùng bằng 0 hoặc cùng lớn hơn 0",
      });
    }
  });

export const SsdPartSchema = z
  .strictObject({
    kind: z.literal("ssd"),
    size: z.enum(["2230", "2242", "2260", "2280", "22110"]),
    protocol: z.enum(["NVMe", "SATA"]),
    /** Bắt buộc với NVMe. */
    pcieGen: z.int().min(1).max(6).optional(),
    doubleSided: z.boolean(),
    /** Khe muốn lắp; bỏ trống thì chọn khe cho kết quả tốt nhất. */
    slotId: z.string().optional(),
  })
  .superRefine((p, ctx) => {
    if (p.protocol === "NVMe" && p.pcieGen === undefined) {
      ctx.addIssue({ code: "custom", path: ["pcieGen"], message: "SSD NVMe cần chọn thế hệ PCIe" });
    }
  });

export const WifiPartSchema = z.strictObject({
  kind: z.literal("wifi"),
  size: z.enum(["2230", "1216"]),
  interface: z.enum(["PCIe", "CNVi"]),
  antennaCount: z.int().min(1).max(4),
});

export const PartSchema = z.discriminatedUnion("kind", [RamPartSchema, SsdPartSchema, WifiPartSchema]);

export type RamPart = z.infer<typeof RamPartSchema>;
export type SsdPart = z.infer<typeof SsdPartSchema>;
export type WifiPart = z.infer<typeof WifiPartSchema>;
export type Part = z.infer<typeof PartSchema>;
export type PartInput = z.input<typeof PartSchema>;
