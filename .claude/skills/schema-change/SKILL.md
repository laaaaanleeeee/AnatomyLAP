---
name: schema-change
description: Thêm, sửa hoặc xóa trường/ràng buộc trong schema dữ liệu Zod của AnatomyLAP (Confidence, Source, Fact, RamSpec, M2SlotSpec, WifiSpec, LayoutItem, LaptopModel...) và đồng bộ mọi nơi liên quan - kiểu TypeScript, validate-data, dữ liệu JSON có sẵn, test, DATA_GUIDE. Dùng khi đổi cấu trúc dữ liệu, thêm ràng buộc chéo, hoặc gặp ca đặc biệt mà schema chưa mô tả được (RAM hàn một phần, khe M.2 riêng...).
---

# Thay đổi schema dữ liệu

Schema là hợp đồng giữa dữ liệu, giao diện, bộ quy tắc tương thích và AI. Sửa một chỗ phải sửa đủ mọi chỗ.

## 1. Xác định thay đổi

- Đọc SPEC §4.2 (quy định nhãn) và §5 (mô hình dữ liệu) để thay đổi không trái đặc tả. Nếu trái, hỏi người dùng trước.
- Tìm mọi nơi dùng trường bị đổi: `grep` tên trường trong `lib/`, `components/`, `app/`, `scripts/`, `data/`.
- Thay đổi có làm dữ liệu cũ không hợp lệ không? Nếu có, phải chuyển đổi dữ liệu cũ trong cùng thay đổi.

## 2. Sửa theo thứ tự

1. **`lib/schema.ts`**: sửa schema Zod. Ràng buộc chéo (giữa các trường, giữa `sourceIds` và `sources`...) viết trong `superRefine`, mỗi lỗi có `path` chỉ đúng trường và `message` tiếng Việt dễ hiểu.
2. **`lib/types.ts`**: chỉ `export type X = z.infer<typeof XSchema>`. Không viết interface bằng tay.
3. **`data/models/*.json`**: chuyển đổi dữ liệu cũ. Trường mới chưa có nguồn → `null` + `unverified`. **Không điền giá trị đoán.**
4. **`lib/validate.ts`** và **`scripts/validate-data.ts`**: dùng chung schema (không lặp lại logic kiểm tra). Lỗi in ra dạng `[tên-file] đường.dẫn.trường: thông báo`. Ràng buộc chéo liên quan tới nguồn dùng `collectFacts()` trong schema: thêm nhóm thông số mới thì phải thêm vào hàm này.
   Script được Node chạy thẳng: import nội bộ kèm đuôi `.ts`, không dùng alias `@/` (xem AGENTS.md).
5. **`lib/data.ts`**: đã gọi `validateModelText`; dữ liệu sai thì build lỗi. Thường không cần sửa.
   Nếu thêm trường hiển thị: thêm nhãn tiếng Việt trong `lib/model-view.ts`.
6. **Code dùng trường**: component, bộ quy tắc tương thích. Chạy `npm run typecheck` để TypeScript chỉ ra chỗ cần sửa.
7. **`docs/DATA_GUIDE.md`**: cập nhật mô tả trường và quy định.

## 3. Test

Trong `lib/schema.test.ts`, dùng model mẫu `lib/__fixtures__/model.ts` (cập nhật fixture khi thêm trường bắt buộc):

- Một bộ dữ liệu hợp lệ đầy đủ phải parse được.
- **Mỗi ràng buộc mới một ca vi phạm**, kiểm cả `path` của lỗi chứ không chỉ "có lỗi".
- Ca biên: mảng rỗng, `null`, chuỗi rỗng, id trùng.

Các ràng buộc chuẩn phải luôn có test: `sourceIds` tồn tại trong `sources`; `vendor` cần ≥ 1 nguồn `vendor-doc`; `reference` cần ≥ 2 nguồn; `verified` cần `verifiedBy` và `verifiedAt`; `value = null` thì nhãn phải là `unverified`; `layout[].id` khớp với id slot/linh kiện.

## 4. Kiểm tra và báo cáo

Chạy skill `verify`. Báo cáo: trường nào đổi, file dữ liệu nào bị chuyển đổi (và có giá trị nào thành `null`), ràng buộc mới và test tương ứng.
