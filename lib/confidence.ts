import type { Confidence } from "./types";

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  verified: "Đã xác minh",
  vendor: "Từ tài liệu hãng",
  reference: "Từ nguồn tham khảo",
  unverified: "Chưa xác minh",
};

export const CONFIDENCE_HINT: Record<Confidence, string> = {
  verified: "Đã đối chiếu với máy thật hoặc người sở hữu xác nhận.",
  vendor: "Lấy từ tài liệu chính thức của hãng.",
  reference: "Tổng hợp từ ít nhất hai nguồn tham khảo độc lập.",
  unverified: "Chưa đủ nguồn đáng tin. Đừng dựa vào thông tin này để mua linh kiện.",
};
