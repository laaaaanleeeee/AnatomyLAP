/** Quy tắc tương thích SSD M.2: kích thước, giao thức, thế hệ PCIe, hai mặt chip, khe đang dùng. */
import type { LaptopModel, M2SlotSpec } from "../types.ts";
import { M2_SLOT_FIELDS, STORAGE_FIELDS } from "../model-view.ts";
import { aggregate, best, evaluate, evaluatePartOnly, type FactRef } from "./engine.ts";
import type { SsdPart } from "./input.ts";
import type { CompatResult } from "./types.ts";

type SlotField = Exclude<keyof M2SlotSpec, "id">;

function checkSlot(slot: M2SlotSpec, part: SsdPart): CompatResult {
  const ref = (key: SlotField): FactRef => ({
    key: `storage.${slot.id}.${key}`,
    def: M2_SLOT_FIELDS[key],
    fact: slot[key],
  });

  const checks = [
    evaluate("ssd-size", "Kích thước", [ref("sizes")], () => {
      const sizes = slot.sizes.value ?? [];
      return (sizes as string[]).includes(part.size)
        ? { status: "pass", reason: `Khe ${slot.id} nhận SSD ${part.size}.` }
        : {
            status: "fail",
            reason: `Khe ${slot.id} chỉ nhận ${sizes.join(", ")}, SSD ${part.size} không vừa.`,
          };
    }),
    evaluate("ssd-protocol", "Giao thức", [ref("protocols")], () => {
      const protocols = slot.protocols.value ?? [];
      return protocols.includes(part.protocol)
        ? { status: "pass", reason: `Khe ${slot.id} hỗ trợ ${part.protocol}.` }
        : {
            status: "fail",
            reason: `Khe ${slot.id} chỉ hỗ trợ ${protocols.join(", ")}, SSD ${part.protocol} không chạy được.`,
          };
    }),
  ];

  if (part.protocol === "NVMe" && part.pcieGen !== undefined) {
    const gen = part.pcieGen;
    checks.push(
      evaluate("ssd-pcie", "Thế hệ PCIe", [ref("pcieGen")], () => {
        const slotGen = slot.pcieGen.value as number;
        return gen > slotGen
          ? {
              status: "caution",
              reason: `SSD PCIe Gen ${gen} sẽ chỉ chạy ở tốc độ Gen ${slotGen} của khe ${slot.id}.`,
            }
          : { status: "pass", reason: `Khe ${slot.id} là PCIe Gen ${slotGen}, đủ cho SSD Gen ${gen}.` };
      })
    );
  }

  checks.push(
    part.doubleSided
      ? evaluate("ssd-double-sided", "SSD hai mặt chip", [ref("doubleSidedOk")], () =>
          slot.doubleSidedOk.value
            ? { status: "pass", reason: `Khe ${slot.id} đủ chỗ cho SSD hai mặt chip.` }
            : {
                status: "caution",
                reason: `Khe ${slot.id} được ghi là không hợp SSD hai mặt chip; SSD có thể vướng, nên chọn loại một mặt.`,
              }
        )
      : evaluatePartOnly("ssd-double-sided", "SSD hai mặt chip", {
          status: "pass",
          reason: "SSD một mặt chip, không lo vướng.",
        })
  );

  checks.push(
    evaluate("ssd-occupied", "Khe trống", [ref("occupiedByDefault")], () =>
      slot.occupiedByDefault.value
        ? {
            status: "caution",
            reason: `Khe ${slot.id} đang có SSD xuất xưởng; lắp vào khe này nghĩa là thay ổ cũ.`,
          }
        : { status: "pass", reason: `Khe ${slot.id} trống khi xuất xưởng.` }
    )
  );

  return { ...aggregate(checks), slotId: slot.id };
}

export function checkSsd(model: LaptopModel, part: SsdPart): CompatResult {
  const slots = model.storage.slots;

  if (part.slotId !== undefined) {
    const slot = slots.find((s) => s.id === part.slotId);
    if (slot) return checkSlot(slot, part);
    return aggregate([
      {
        id: "ssd-slot",
        label: "Khe M.2",
        status: "unknown",
        reason: `Không có dữ liệu cho khe "${part.slotId}".`,
        facts: [],
        hints: [],
      },
    ]);
  }

  if (slots.length === 0) {
    return aggregate([
      evaluate(
        "ssd-slot",
        "Khe M.2",
        [{ key: "storage.slotCount", def: STORAGE_FIELDS.slotCount, fact: model.storage.slotCount }],
        () => ({ status: "fail", reason: "Máy không có khe M.2 nào để lắp SSD." })
      ),
    ]);
  }

  // Thử từng khe đã biết, lấy khe cho kết quả tốt nhất.
  return best(slots.map((s) => checkSlot(s, part)))!;
}
