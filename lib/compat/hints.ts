/**
 * Gợi ý người dùng tự kiểm tra thêm ở đâu khi một thông số còn thiếu hoặc chưa xác minh.
 * Khóa là đường dẫn trường; khe M.2 dùng dạng "m2.<trường>".
 */
const HINTS: Record<string, string> = {
  "ram.generation": "Trang thông số (Specification) của hãng, hoặc CPU-Z tab Memory (mục Type).",
  "ram.formFactor": "CPU-Z tab SPD (mục Module Type).",
  "ram.slots": "Trang thông số của hãng, user manual, hoặc mở nắp lưng để đếm khe.",
  "ram.solderedGB": "Trang thông số của hãng; hoặc so tổng RAM với các thanh hiện trong CPU-Z tab SPD.",
  "ram.maxPerSlotGB": "User manual, trang hỗ trợ của hãng, hoặc công cụ tra cứu của Crucial/Kingston.",
  "ram.maxTotalGB": "Trang thông số của hãng, user manual, hoặc công cụ tra cứu của Crucial/Kingston.",
  "ram.supportedSpeedMTs": "Trang thông số của hãng; CPU-Z tab Memory cho biết tốc độ đang chạy.",
  "storage.slotCount": "Trang thông số của hãng, user manual, hoặc mở nắp lưng.",
  "m2.sizes": "Mở nắp lưng xem vị trí ốc giữ SSD, hoặc user manual.",
  "m2.protocols": "Trang thông số của hãng (mục Storage/SSD slot).",
  "m2.pcieGen": "Trang thông số của hãng; HWiNFO (Drives) cho biết tốc độ PCIe đang chạy.",
  "m2.doubleSidedOk": "Mở nắp lưng xem khoảng trống dưới khe; bài teardown của model.",
  "m2.occupiedByDefault": "HWiNFO hoặc Disk Management: máy đang có bao nhiêu ổ SSD.",
  "wifi.size": "Mở nắp lưng xem card Wi-Fi, hoặc bài teardown của model.",
  "wifi.interface":
    "Tên card trong Device Manager chỉ cho biết card đang lắp, chưa cho biết khe nhận được card PCIe hay CNVi. Cần tài liệu service của hãng laptop, hoặc bài/video có người đã lắp thử loại card đó vào đúng model.",
  "wifi.biosWhitelist": "Forum, bài teardown của model, hoặc hỏi trung tâm bảo hành.",
  "wifi.antennaCount": 'Trang thông số (ví dụ "2x2"), hoặc mở nắp lưng đếm dây antenna.',
};

export function hintFor(key: string): string {
  const slotField = /^storage\.[^.]+\.(\w+)$/.exec(key)?.[1];
  const lookup = slotField && key !== "storage.slotCount" ? `m2.${slotField}` : key;
  return HINTS[lookup] ?? "Trang thông số của hãng hoặc user manual.";
}
