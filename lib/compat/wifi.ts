/** Quy tắc tương thích card Wi-Fi: kích thước, PCIe/CNVi, whitelist BIOS, số antenna. */
import type { LaptopModel } from "../types.ts";
import { WIFI_FIELDS } from "../model-view.ts";
import { aggregate, evaluate, type FactRef } from "./engine.ts";
import type { WifiPart } from "./input.ts";
import type { CompatResult } from "./types.ts";

export function checkWifi(model: LaptopModel, part: WifiPart): CompatResult {
  const wifi = model.wifi;
  const ref = (key: keyof typeof wifi): FactRef => ({
    key: `wifi.${key}`,
    def: WIFI_FIELDS[key],
    fact: wifi[key],
  });

  const checks = [
    evaluate("wifi-size", "Kích thước card", [ref("size")], () => {
      if (wifi.size.value === "soldered") {
        return { status: "fail", reason: "Card Wi-Fi của máy hàn trên bo mạch, không thay được." };
      }
      return wifi.size.value === part.size
        ? { status: "pass", reason: `Máy dùng card M.2 ${wifi.size.value}, khớp với card ${part.size}.` }
        : {
            status: "fail",
            reason: `Máy dùng card M.2 ${wifi.size.value}, card ${part.size} không vừa khe.`,
          };
    }),
    evaluate("wifi-interface", "Giao tiếp (PCIe/CNVi)", [ref("interface")], () => {
      const supported = wifi.interface.value === "PCIe+CNVi" ? ["PCIe", "CNVi"] : [wifi.interface.value];
      if (supported.includes(part.interface)) {
        return { status: "pass", reason: `Khe Wi-Fi của máy hỗ trợ card ${part.interface}.` };
      }
      return part.interface === "CNVi"
        ? {
            status: "fail",
            reason:
              "Card CNVi chỉ chạy trên nền tảng Intel có hỗ trợ CNVi; khe của máy chỉ hỗ trợ card PCIe.",
          }
        : { status: "fail", reason: "Khe Wi-Fi của máy chỉ hỗ trợ card CNVi, card PCIe không chạy được." };
    }),
    evaluate("wifi-whitelist", "Whitelist trong BIOS", [ref("biosWhitelist")], () =>
      wifi.biosWhitelist.value
        ? {
            status: "caution",
            reason: "BIOS của máy có whitelist; card không nằm trong danh sách có thể không được nhận.",
          }
        : { status: "pass", reason: "BIOS không giới hạn card Wi-Fi." }
    ),
    evaluate("wifi-antenna", "Số dây antenna", [ref("antennaCount")], () => {
      const count = wifi.antennaCount.value as number;
      return part.antennaCount > count
        ? {
            status: "caution",
            reason: `Card cần ${part.antennaCount} dây antenna nhưng máy chỉ có ${count}; card chạy dưới hiệu năng tối đa.`,
          }
        : {
            status: "pass",
            reason: `Máy có ${count} dây antenna, đủ cho card ${part.antennaCount} antenna.`,
          };
    }),
  ];
  return aggregate(checks);
}
