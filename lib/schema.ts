/**
 * Schema dữ liệu model laptop (SPEC mục 4–5). Đây là nguồn sự thật duy nhất:
 * kiểu TypeScript (lib/types.ts), validate-data, bước build và test đều dùng file này.
 *
 * Lưu ý: file này được Node chạy trực tiếp (scripts/validate-data.ts, chế độ bỏ kiểu),
 * nên chỉ dùng cú pháp TypeScript có thể xóa được (không enum, không namespace) và
 * import file .ts phải ghi rõ đuôi.
 */
import { z } from "zod";

// ---------------------------------------------------------------------------
// Khối cơ bản
// ---------------------------------------------------------------------------

export const CONFIDENCE_LEVELS = ["verified", "vendor", "reference", "unverified"] as const;
export const ConfidenceSchema = z.enum(CONFIDENCE_LEVELS);

export const SOURCE_KINDS = ["vendor-doc", "teardown", "video", "forum", "own-reading", "other"] as const;
/** Loại nguồn bắt buộc có URL. own-reading (ảnh chụp lưu nội bộ) và other thì không. */
const SOURCE_KINDS_REQUIRING_URL: ReadonlySet<string> = new Set(["vendor-doc", "teardown", "video", "forum"]);

const isoDate = z.iso.date({ message: "ngày phải có dạng YYYY-MM-DD" });
const nonEmpty = z.string().trim().min(1, { message: "không được để trống" });
const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
  message: "id chỉ gồm chữ thường, số và dấu gạch ngang (ví dụ ssd-1)",
});
const positiveInt = z.int().positive();
const nonNegativeInt = z.int().nonnegative();

export const SourceSchema = z
  .strictObject({
    id,
    title: nonEmpty,
    kind: z.enum(SOURCE_KINDS),
    url: z.url({ message: "URL không hợp lệ" }).optional(),
    accessedAt: isoDate.optional(),
  })
  .superRefine((source, ctx) => {
    if (SOURCE_KINDS_REQUIRING_URL.has(source.kind) && !source.url) {
      ctx.addIssue({ code: "custom", path: ["url"], message: `nguồn loại "${source.kind}" cần có url` });
    }
  });

/**
 * Một thông số: giá trị + nhãn tin cậy + nguồn.
 * Ràng buộc cục bộ kiểm tra ở đây; ràng buộc cần danh sách nguồn kiểm tra ở cấp model.
 */
export function fact<T extends z.ZodType>(value: T) {
  return z
    .strictObject({
      value: value.nullable(),
      confidence: ConfidenceSchema,
      sourceIds: z.array(z.string()),
      verifiedBy: nonEmpty.optional(),
      verifiedAt: isoDate.optional(),
      note: z.string().optional(),
    })
    .superRefine((f, ctx) => {
      // Trong hàm generic, TypeScript không suy ra được trường `value`; đọc qua kiểu unknown.
      const factValue = (f as { value?: unknown }).value;
      if (factValue === null && f.confidence !== "unverified") {
        ctx.addIssue({
          code: "custom",
          path: ["confidence"],
          message: `giá trị null (chưa có dữ liệu) thì nhãn phải là "unverified", không phải "${f.confidence}"`,
        });
      }
      if (f.confidence === "verified") {
        if (!f.verifiedBy) {
          ctx.addIssue({
            code: "custom",
            path: ["verifiedBy"],
            message: 'nhãn "verified" cần ghi verifiedBy',
          });
        }
        if (!f.verifiedAt) {
          ctx.addIssue({
            code: "custom",
            path: ["verifiedAt"],
            message: 'nhãn "verified" cần ghi verifiedAt',
          });
        }
      }
      if (new Set(f.sourceIds).size !== f.sourceIds.length) {
        ctx.addIssue({ code: "custom", path: ["sourceIds"], message: "sourceIds bị trùng" });
      }
    });
}

/** Schema Fact với giá trị bất kỳ: dùng cho code duyệt chung mọi thông số. */
export const AnyFactSchema = fact(z.unknown());

// ---------------------------------------------------------------------------
// Thông số theo linh kiện
// ---------------------------------------------------------------------------

export const RamSpecSchema = z.strictObject({
  generation: fact(z.enum(["DDR4", "DDR5"])),
  formFactor: fact(z.enum(["SODIMM"])),
  slots: fact(nonNegativeInt),
  /** 0 nếu không có RAM hàn. */
  solderedGB: fact(nonNegativeInt),
  maxPerSlotGB: fact(positiveInt),
  maxTotalGB: fact(positiveInt),
  supportedSpeedMTs: fact(positiveInt),
});

export const M2_SIZES = ["2230", "2242", "2280"] as const;

export const M2SlotSpecSchema = z.strictObject({
  id,
  sizes: fact(z.array(z.enum(M2_SIZES)).min(1)),
  protocols: fact(z.array(z.enum(["NVMe", "SATA"])).min(1)),
  pcieGen: fact(z.int().min(1).max(6)),
  doubleSidedOk: fact(z.boolean()),
  occupiedByDefault: fact(z.boolean()),
});

export const StorageSpecSchema = z.strictObject({
  /** Tổng số khe M.2 của máy. Danh sách `slots` chỉ liệt kê các khe đã biết. */
  slotCount: fact(nonNegativeInt),
  slots: z.array(M2SlotSpecSchema),
});

export const WifiSpecSchema = z.strictObject({
  size: fact(z.enum(["2230", "1216", "soldered"])),
  interface: fact(z.enum(["PCIe", "CNVi", "PCIe+CNVi"])),
  biosWhitelist: fact(z.boolean()),
  antennaCount: fact(nonNegativeInt),
});

/** Pin: chỉ để tham khảo, không khuyến khích tự thay. */
export const BatterySpecSchema = z.strictObject({
  capacityWh: fact(z.number().positive()),
});

// ---------------------------------------------------------------------------
// Bố cục (sơ đồ 2D/3D), tách khỏi thông số kỹ thuật
// ---------------------------------------------------------------------------

export const LAYOUT_KINDS = [
  "back-cover",
  "battery",
  "mainboard",
  "ram",
  "ssd",
  "wifi",
  "fan",
  "heatpipe",
] as const;

export const LayoutItemSchema = z.strictObject({
  /** Với kind "ssd": trùng id một khe trong storage.slots. */
  id,
  kind: z.enum(LAYOUT_KINDS),
  /** Vị trí tương đối [x, y] trên mặt phẳng máy (nhìn từ đáy). Có nhãn tin cậy riêng. */
  position: fact(z.tuple([z.number(), z.number()])),
  /** Kích thước [rộng, dày, sâu] theo chuẩn công nghiệp; không cần nguồn. */
  size: z.tuple([z.number().positive(), z.number().positive(), z.number().positive()]),
  /** Thứ tự tầng khi xếp tầng: 0 là tầng dưới cùng. */
  layer: nonNegativeInt,
});

// ---------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------

const LaptopModelBaseSchema = z.strictObject({
  slug: id,
  brand: nonEmpty,
  series: nonEmpty,
  modelCode: nonEmpty,
  sku: nonEmpty.optional(),
  ram: RamSpecSchema,
  storage: StorageSpecSchema,
  wifi: WifiSpecSchema,
  battery: BatterySpecSchema,
  layout: z.array(LayoutItemSchema),
  warrantyNotes: fact(nonEmpty),
  sources: z.array(SourceSchema),
  lastUpdated: isoDate,
});

type LaptopModelBase = z.infer<typeof LaptopModelBaseSchema>;
type AnyFact = z.infer<typeof AnyFactSchema>;
type Path = (string | number)[];

/** Liệt kê mọi Fact trong model kèm đường dẫn, để kiểm tra ràng buộc liên quan tới nguồn. */
export function collectFacts(model: LaptopModelBase): { path: Path; fact: AnyFact }[] {
  const out: { path: Path; fact: AnyFact }[] = [];
  const addGroup = (prefix: Path, group: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(group)) {
      if (value && typeof value === "object" && "confidence" in value) {
        out.push({ path: [...prefix, key], fact: value as AnyFact });
      }
    }
  };
  addGroup(["ram"], model.ram);
  addGroup(["storage"], model.storage);
  model.storage.slots.forEach((slot, i) => addGroup(["storage", "slots", i], slot));
  addGroup(["wifi"], model.wifi);
  addGroup(["battery"], model.battery);
  model.layout.forEach((item, i) => out.push({ path: ["layout", i, "position"], fact: item.position }));
  out.push({ path: ["warrantyNotes"], fact: model.warrantyNotes });
  return out;
}

function findDuplicates(values: string[]): Set<string> {
  const seen = new Set<string>();
  const dup = new Set<string>();
  for (const v of values) (seen.has(v) ? dup : seen).add(v);
  return dup;
}

export const LaptopModelSchema = LaptopModelBaseSchema.superRefine((model, ctx) => {
  const issue = (path: Path, message: string) => ctx.addIssue({ code: "custom", path, message });

  // Nguồn: id không trùng.
  const sourceById = new Map(model.sources.map((s) => [s.id, s]));
  const dupSources = findDuplicates(model.sources.map((s) => s.id));
  model.sources.forEach((s, i) => {
    if (dupSources.has(s.id)) issue(["sources", i, "id"], `id nguồn "${s.id}" bị trùng`);
  });

  // Từng thông số: nguồn tồn tại và đủ cho nhãn.
  for (const { path, fact: f } of collectFacts(model)) {
    f.sourceIds.forEach((sid, i) => {
      if (!sourceById.has(sid)) issue([...path, "sourceIds", i], `nguồn "${sid}" không có trong sources`);
    });
    const known = f.sourceIds.filter((sid) => sourceById.has(sid));
    if (f.confidence === "vendor" && !known.some((sid) => sourceById.get(sid)?.kind === "vendor-doc")) {
      issue([...path, "confidence"], 'nhãn "vendor" cần ít nhất một nguồn loại vendor-doc');
    }
    if (f.confidence === "reference" && known.length < 2) {
      issue([...path, "confidence"], `nhãn "reference" cần ít nhất 2 nguồn (đang có ${known.length})`);
    }
    if (f.confidence === "verified" && known.length < 1) {
      issue([...path, "confidence"], 'nhãn "verified" cần ít nhất một nguồn làm bằng chứng');
    }
  }

  // Khe M.2: id không trùng, không nhiều hơn tổng số khe (khi đã biết).
  const slotIds = model.storage.slots.map((s) => s.id);
  const dupSlots = findDuplicates(slotIds);
  model.storage.slots.forEach((s, i) => {
    if (dupSlots.has(s.id)) issue(["storage", "slots", i, "id"], `id khe "${s.id}" bị trùng`);
  });
  const slotCount = model.storage.slotCount.value;
  if (slotCount !== null && model.storage.slots.length > slotCount) {
    issue(
      ["storage", "slots"],
      `liệt kê ${model.storage.slots.length} khe M.2 nhưng storage.slotCount là ${slotCount}`
    );
  }

  // Layout: id không trùng; khớp với khe M.2; số khối RAM không vượt số khe.
  const dupLayout = findDuplicates(model.layout.map((l) => l.id));
  const slotIdSet = new Set(slotIds);
  model.layout.forEach((item, i) => {
    if (dupLayout.has(item.id)) issue(["layout", i, "id"], `id layout "${item.id}" bị trùng`);
    if (item.kind === "ssd" && !slotIdSet.has(item.id)) {
      issue(["layout", i, "id"], `layout ssd "${item.id}" không khớp id khe nào trong storage.slots`);
    }
  });
  const ssdLayoutIds = new Set(model.layout.filter((l) => l.kind === "ssd").map((l) => l.id));
  model.storage.slots.forEach((s, i) => {
    if (!ssdLayoutIds.has(s.id))
      issue(["storage", "slots", i, "id"], `khe "${s.id}" chưa có vị trí trong layout`);
  });
  const ramSlots = model.ram.slots.value;
  const ramBlocks = model.layout.filter((l) => l.kind === "ram").length;
  if (ramSlots !== null && ramBlocks > ramSlots) {
    issue(["layout"], `layout có ${ramBlocks} khối RAM nhưng ram.slots là ${ramSlots}`);
  }
});
