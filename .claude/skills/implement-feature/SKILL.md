---
name: implement-feature
description: Thực hiện trọn vẹn một feature (F0–F10) hoặc một mục lẻ trong docs/CHECKLIST-v1.md của AnatomyLAP - tạo nhánh, viết code, chạy đủ các bước CI, đánh dấu checklist và báo cáo (không tự commit hay push). Dùng khi người dùng nói "làm F1", "thực hiện feature F4", "implement F3", hoặc nêu tên một mục trong checklist.
---

# Thực hiện một feature trong checklist

## 1. Nắm phạm vi

1. Đọc mục của feature trong `docs/CHECKLIST-v1.md`: danh sách việc, tiêu chí **✅ Xong khi** và điều kiện chuyển giai đoạn **⛳** mà feature góp phần.
2. Xem cột "Phụ thuộc" trong bảng feature. Nếu feature phụ thuộc chưa xong, báo người dùng trước khi bắt đầu.
3. Đọc các mục SPEC liên quan (`docs/SPEC.md`): dữ liệu §4–5; tương thích §6.1; sơ đồ §7; quy trình thêm model §8.
4. Đọc code hiện có mà feature sẽ sửa. Không làm lại những gì đã có.
5. Chia các mục thành 3 nhóm:
   - **làm được bằng code**: làm;
   - **cần người dùng** (dashboard, tài khoản, máy thật, pháp lý, nghiên cứu người dùng, chọn nhà cung cấp): không làm giả; ghi vào báo cáo;
   - **quyết định thật sự mơ hồ**: hỏi người dùng một lần, gom các câu hỏi lại, trước khi viết code phụ thuộc vào câu trả lời.

## 2. Tạo nhánh

`git checkout -b feature/<fN>-<tên-ngắn>` từ `main` mới nhất. Không làm trên `main`.

## 3. Viết code

- Trước khi dùng API nào của Next.js, đọc hướng dẫn tương ứng trong `node_modules/next/dist/docs/` (Next 16 khác các bản cũ).
- Theo `AGENTS.md`: schema Zod + `z.infer`, CSS thuần với biến và CSS Modules, chữ trên giao diện bằng tiếng Việt, code bằng tiếng Anh.
- Dùng skill chuyên biệt khi khớp: `schema-change` (schema dữ liệu), `compat-rule` (quy tắc tương thích), `ui-component` (giao diện), `add-laptop-model` (dữ liệu model).
- Viết test cùng lúc với code (`*.test.ts`), nhất là cho quy tắc và ràng buộc schema, gồm cả ca thiếu dữ liệu và ca `unverified`.
- Không đưa giá trị bịa vào `data/`. Feature cần dữ liệu chưa có thì dùng `null` + `unverified`, hoặc dừng lại và hỏi.
- Chỉ sửa trong phạm vi feature. Vấn đề không liên quan thì ghi vào báo cáo, không âm thầm sửa.

## 4. Kiểm tra

Dùng skill `verify`: chạy đủ chuỗi CI và sửa đến khi tất cả đều qua.

Với việc giao diện, chạy app và gọi các trang bị ảnh hưởng để xác nhận trang hiển thị được. Nếu không kiểm tra được bố cục trên điện thoại thì nói rõ.

## 5. Cập nhật checklist

Trong `docs/CHECKLIST-v1.md`, chỉ đánh `[x]` cho mục thật sự xong và đã kiểm tra. Mục để lại cho người dùng giữ `[ ]` và thêm ghi chú nghiêng ngắn nói lý do (ví dụ _(cần thao tác trên dashboard Vercel)_). Đánh dấu cả các dòng tương ứng trong "Việc nên làm ngay". Nếu thấy kế hoạch cần đổi, nói trong báo cáo, không tự viết lại kế hoạch.

## 6. Không commit: để người dùng kiểm tra

**Không chạy `git add`, `git commit`, `git push` hay mở PR.** Để mọi thay đổi trong working tree cho người dùng xem bằng `git status` / `git diff`. Gọi skill này không có nghĩa là được phép commit (xem mục "Không tự commit, push" trong AGENTS.md).

Chuẩn bị sẵn trong báo cáo:

- danh sách file thêm/sửa/xóa (`git status --short`);
- commit message đề xuất: `feat(fN): <tóm tắt>`, phần thân liệt kê các thay đổi chính.

Chỉ commit khi người dùng trả lời đồng ý trong tin nhắn sau, và chỉ làm đúng việc họ cho phép (commit không bao gồm push).

## 7. Báo cáo (tiếng Việt)

1. **Tóm tắt**: bao nhiêu mục đã xong, mục nào còn lại, tên nhánh; nói rõ thay đổi **chưa được commit**.
2. **Kết quả kiểm tra**: bảng từng bước kiểm tra và kết quả (số test, các route được build).
3. **Đã làm**: theo từng mục checklist, thay đổi gì, kèm link tới file.
4. **Quyết định tự đưa ra**: những gì tự chọn khi không được dặn, để người dùng có thể đổi lại.
5. **Còn lại / cần bạn làm**: mục cần người dùng, và tiêu chí "Xong khi" đã đạt chưa.
6. **Lưu ý**: các lỗi/điểm bất ngờ gặp phải.
7. **Commit đề xuất**: danh sách file và commit message ở bước 6, kết thúc bằng câu hỏi "Bạn muốn tôi commit không?".
