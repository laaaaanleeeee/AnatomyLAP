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

/** Điều kiện để gắn từng nhãn (khớp với ràng buộc trong lib/schema.ts), hiển thị ở trang "về độ tin cậy". */
export const CONFIDENCE_REQUIREMENT: Record<Confidence, string> = {
  verified:
    "Ghi rõ ai xác minh, ngày xác minh, và có ít nhất một bằng chứng (ví dụ ảnh chụp phần mềm đọc máy).",
  vendor: "Có ít nhất một tài liệu chính thức của hãng laptop hoặc hãng linh kiện.",
  reference: "Có ít nhất hai nguồn độc lập (bài tháo máy, video, diễn đàn) cho cùng một giá trị.",
  unverified: "Thiếu nguồn, chỉ có một nguồn không chính thức, hoặc các nguồn mâu thuẫn nhau.",
};
