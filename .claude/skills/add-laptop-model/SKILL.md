---
name: add-laptop-model
description: Thêm model laptop mới vào AnatomyLAP hoặc điền/cập nhật thông số một model có sẵn trong data/models/, theo quy trình 8 bước ở SPEC §8, mỗi thông số có nguồn và nhãn tin cậy. Dùng khi người dùng muốn thêm model ("thêm model Legion 5"), tìm thông số cho một model, hoặc cập nhật dữ liệu model.
---

# Thêm hoặc cập nhật một model laptop

Dữ liệu chính là sản phẩm. Một câu "lắp được" sai làm người dùng mất tiền; một giá trị `null` thì không. **Không bao giờ điền giá trị từ trí nhớ hoặc suy ra từ một model tương tự.**

## Trước khi bắt đầu

- Đọc `docs/DATA_GUIDE.md` và SPEC §4 (nguồn, nhãn tin cậy), §8 (quy trình).
- Schema là căn cứ cho các trường: `lib/schema.ts` khi F1 xong, trước đó là `lib/types.ts`. Sao chép một file có sẵn trong `data/models/` làm mẫu.
- Hỏi người dùng những gì chỉ họ có: mã model/SKU chính xác, có máy thật không, có mở nắp lưng không, ảnh chụp hoặc ảnh màn hình phần mềm.

## 8 bước (SPEC §8)

Ghi giờ công từng bước vào `docs/timelog.csv` (model, bước, số giờ, khó khăn), kể cả bước do người dùng làm. Số liệu này dùng để đo giả thuyết H3.

1. **Xác định model.** Mã model, SKU và các biến thể chính xác. Cùng tên thương mại chưa chắc cùng bo mạch. Ghi SKU vào dữ liệu.
2. **Tài liệu hãng.** Trang thông số, user manual, tài liệu service của hãng. Thêm từng tài liệu vào `sources` với `kind: "vendor-doc"`, URL và `accessedAt` (ngày hôm nay).
3. **Nguồn teardown/forum** cho số khe và vị trí. `kind: "teardown" | "video" | "forum"`. Chỉ ghi nguồn và link; không sao chép ảnh hay chữ.
4. **Đọc máy thật**, nếu có: BIOS, HWiNFO, CPU-Z, Device Manager → `kind: "own-reading"`. Cách này cho biết cấu hình đang lắp, **không** cho biết khe trống hay dung lượng tối đa.
5. **Nhập thông số**: RAM (thế hệ, số khe, RAM hàn, tối đa mỗi khe/tổng, tốc độ), SSD M.2 (số khe, kích thước, giao thức, PCIe gen, hỗ trợ hai mặt chip, khe đang dùng), Wi-Fi (kích thước, PCIe/CNVi, whitelist BIOS, số antenna), bảo hành, pin (chỉ tham khảo). Gắn nhãn cho từng giá trị:
   - `vendor`: ≥ 1 nguồn `vendor-doc`
   - `reference`: ≥ 2 nguồn độc lập thống nhất
   - `verified`: đã kiểm trên máy hoặc người sở hữu xác nhận; ghi ai và ngày nào
   - còn lại `unverified`; giá trị `null` luôn là `unverified`
   - nguồn mâu thuẫn → ghi cả hai giá trị vào ghi chú, gắn `unverified`
6. **Layout.** Nhập vị trí/tầng của linh kiện. Dùng kích thước chuẩn công nghiệp (JEDEC SODIMM, M.2 2280); chỉ vị trí tương đối là lấy từ nguồn. Vị trí cũng có nhãn tin cậy riêng.
7. **Kiểm tra.** `npm run validate-data` và `npm test` phải qua. Sau đó chạy app và mở `/models/<slug>` để xem trước.
8. **Xuất bản.** Đặt `lastUpdated` là ngày hôm nay. **Không tự commit**: để thay đổi trong working tree, đề xuất commit message (`feat(f2): add <model>` / `fix(f2): update <model> <trường>`) và hỏi người dùng.

## Đặt tên file

`data/models/<hãng>-<dòng>-<mã-model>.json`, chữ thường, nối bằng gạch ngang, trùng với `slug` (ví dụ `msi-katana-gf66-11uc.json`).

## Báo cáo cho người dùng (tiếng Việt)

- Bảng các thông số chính: giá trị, nhãn, nguồn.
- Thông số trọng tâm nào còn dưới mức `vendor`/`reference` (quyết định điều kiện chuyển GĐ0 → GĐ1), và cần gì để nâng nhãn (tài liệu cần tìm, thông số cần đọc trên máy, mở nắp lưng).
- Các mâu thuẫn giữa nguồn.
- Giờ công từng bước.
