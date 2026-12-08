/** Quy tắc tương thích RAM: thế hệ, chuẩn module, dung lượng mỗi khe/tổng, số khe, tốc độ. */
import type { LaptopModel } from "../types.ts";
import { RAM_FIELDS } from "../model-view.ts";
import { aggregate, evaluate, type FactRef } from "./engine.ts";
import type { RamPart } from "./input.ts";
import type { CompatResult } from "./types.ts";

export function checkRam(model: LaptopModel, part: RamPart): CompatResult {
  const ram = model.ram;
  const ref = (key: keyof typeof ram): FactRef => ({
    key: `ram.${key}`,
    def: RAM_FIELDS[key],
    fact: ram[key],
  });
  const kept = part.keepInstalled;
  const modulesNeeded = part.moduleCount + kept.count;
  const newGB = part.moduleCount * part.capacityGB;

  const checks = [
    evaluate("ram-generation", "Thế hệ RAM", [ref("generation")], () =>
      ram.generation.value === part.generation
        ? { status: "pass", reason: `Máy dùng ${ram.generation.value}, khớp với RAM ${part.generation}.` }
        : {
            status: "fail",
            reason: `Máy dùng ${ram.generation.value}, RAM ${part.generation} không cắm được.`,
          }
    ),
    evaluate("ram-form-factor", "Chuẩn module", [ref("formFactor")], () =>
      ram.formFactor.value === part.formFactor
        ? { status: "pass", reason: `Máy dùng thanh ${ram.formFactor.value}.` }
        : {
            status: "fail",
            reason: `Máy dùng thanh ${ram.formFactor.value}, thanh ${part.formFactor} không vừa khe.`,
          }
    ),
    evaluate("ram-per-slot", "Dung lượng mỗi thanh", [ref("maxPerSlotGB")], () => {
      const max = ram.maxPerSlotGB.value as number;
      return part.capacityGB <= max
        ? { status: "pass", reason: `Thanh ${part.capacityGB} GB không vượt mức tối đa ${max} GB mỗi khe.` }
        : { status: "fail", reason: `Thanh ${part.capacityGB} GB vượt mức tối đa ${max} GB mỗi khe.` };
    }),
    evaluate("ram-slots", "Số khe còn dùng được", [ref("slots")], () => {
      const slots = ram.slots.value as number;
      return modulesNeeded <= slots
        ? {
            status: "pass",
            reason: `Cần ${modulesNeeded} khe (${part.moduleCount} thanh mới, ${kept.count} thanh giữ lại), máy có ${slots} khe.`,
          }
        : {
            status: "fail",
            reason: `Cần ${modulesNeeded} khe (${part.moduleCount} thanh mới, ${kept.count} thanh giữ lại) nhưng máy chỉ có ${slots} khe.`,
          };
    }),
    evaluate("ram-total", "Tổng dung lượng", [ref("maxTotalGB"), ref("solderedGB")], () => {
      const max = ram.maxTotalGB.value as number;
      const soldered = ram.solderedGB.value as number;
      const total = newGB + kept.totalGB + soldered;
      const parts = [
        `${newGB} GB mới`,
        kept.totalGB > 0 ? `${kept.totalGB} GB giữ lại` : "",
        soldered > 0 ? `${soldered} GB hàn trên bo` : "",
      ]
        .filter(Boolean)
        .join(" + ");
      return total <= max
        ? { status: "pass", reason: `Tổng ${total} GB (${parts}) không vượt mức tối đa ${max} GB.` }
        : { status: "fail", reason: `Tổng ${total} GB (${parts}) vượt mức tối đa ${max} GB.` };
    }),
    evaluate("ram-speed", "Tốc độ", [ref("supportedSpeedMTs")], () => {
      const supported = ram.supportedSpeedMTs.value as number;
      if (part.speedMTs === supported) {
        return { status: "pass", reason: `RAM ${part.speedMTs} MT/s đúng tốc độ máy hỗ trợ.` };
      }
      return part.speedMTs > supported
        ? {
            status: "caution",
            reason: `RAM ${part.speedMTs} MT/s sẽ chỉ chạy ở ${supported} MT/s (mức máy hỗ trợ).`,
          }
        : {
            status: "caution",
            reason: `RAM ${part.speedMTs} MT/s chậm hơn mức máy hỗ trợ (${supported} MT/s); máy sẽ chạy ở tốc độ của RAM.`,
          };
    }),
  ];
  return aggregate(checks);
}
