---
name: compat-rule
description: Viết hoặc sửa quy tắc kiểm tra tương thích linh kiện (RAM, SSD M.2, card Wi-Fi) của AnatomyLAP, kèm test đơn vị và test hồi quy. Dùng khi làm F4, thêm điều kiện kiểm tra mới, sửa kết quả tương thích sai, hoặc thêm loại linh kiện mới vào bộ quy tắc.
---

# Viết quy tắc tương thích

Bộ quy tắc là nơi duy nhất đưa ra kết luận "lắp được". AI (F9) chỉ diễn đạt lại kết quả của nó. Sai ở đây thì người dùng mua nhầm linh kiện.

## Bất biến (không được phá)

1. Kết quả luôn là một trong 4 trạng thái: `compatible` (lắp được), `caution` (có lưu ý), `incompatible` (không lắp được), `unknown` (chưa đủ dữ liệu).
2. **Thông số `null` hoặc `unverified` không bao giờ dẫn tới `compatible`.** Thiếu dữ liệu cho điều kiện bắt buộc → `unknown`.
3. `incompatible` chỉ khi một điều kiện bắt buộc bị vi phạm **bởi dữ liệu đủ tin cậy**. Dữ liệu `unverified` chỉ được dẫn tới `unknown`.
4. Mỗi kết quả kèm: danh sách điều kiện đã kiểm (đạt/không đạt/thiếu dữ liệu), thông số đã dùng, nguồn của chúng, và **nhãn thấp nhất** trong các thông số đã dùng.
5. Hàm quy tắc là hàm thuần (pure): không đọc file, không gọi mạng, không phụ thuộc thời gian. Dễ test, dùng chung cho form và AI.
6. Lý do (`reason`) viết tiếng Việt, ngắn, nói rõ điều kiện nào quyết định kết quả.

## Thứ tự ưu tiên khi gộp các điều kiện

`incompatible` (từ dữ liệu tin cậy) > `unknown` > `caution` > `compatible`.

## Điều kiện theo loại linh kiện (SPEC §6.1, checklist F4)

- **RAM:** thế hệ (DDR4/DDR5), dạng SODIMM, dung lượng mỗi khe và tổng, còn khe trống không, tốc độ (cao hơn máy hỗ trợ → `caution`: chạy ở tốc độ thấp hơn).
- **SSD:** kích thước (2230/2242/2280), giao thức (NVMe/SATA), PCIe gen (cao hơn → `caution`), hai mặt chip (máy chỉ hỗ trợ một mặt → `caution` hoặc `incompatible` tùy dữ liệu).
- **Wi-Fi:** kích thước (2230/1216), PCIe hay CNVi (CNVi chỉ chạy trên nền tảng Intel phù hợp), whitelist BIOS, số antenna.

## Quy trình

1. Đọc SPEC §6.1 và code hiện có trong `lib/compat/`. Mọi điều kiện cần dữ liệu máy phải đi qua `evaluate()` trong `engine.ts`: hàm này thực thi bất biến 2–4 (null/unverified → unknown, nhãn thấp nhất). Không tự viết lại logic đó trong từng quy tắc. Gợi ý tự kiểm tra cho thông số mới thêm vào `hints.ts`.
2. Đầu vào linh kiện định nghĩa bằng schema Zod (dùng chung cho form F4 và AI F9).
3. Viết test **trước hoặc cùng lúc** với quy tắc, mỗi điều kiện ít nhất:
   - ca đạt, ca vi phạm, ca `caution` (nếu có);
   - ca thông số máy là `null`;
   - ca thông số máy là `unverified` (kể cả khi giá trị "khớp" → vẫn phải `unknown`).
4. Giữ **test hồi quy chung**: duyệt mọi tổ hợp thông số `null`/`unverified` và khẳng định không có kết quả nào là `compatible`.
5. Kiểm tra nhãn thấp nhất: kết hợp `vendor` + `reference` → kết quả mang `reference`.
6. Chạy skill `verify`.

## Báo cáo

Liệt kê điều kiện đã thêm/sửa, bảng các ca test (đầu vào → trạng thái mong đợi), và ca nào bộ quy tắc trả `unknown` vì dữ liệu hiện tại còn thiếu.
