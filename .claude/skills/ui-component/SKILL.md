---
name: ui-component
description: Tạo hoặc sửa component/trang giao diện của AnatomyLAP bằng CSS thuần (CSS Modules + biến trong globals.css) - bảng "nâng cấp được gì", ConfidenceBadge, sơ đồ 2D SVG, form kiểm tra tương thích, trang pháp lý. Dùng cho mọi việc giao diện ở F3, F5, F6, F4 (form) và F10.
---

# Làm giao diện

## Quy định chung

- **CSS thuần.** Không Tailwind, không CSS-in-JS, không thư viện UI. Mỗi component một file `Ten.module.css` đặt cạnh `Ten.tsx`. `app/globals.css` chỉ chứa biến, reset và kiểu chữ cơ bản; chỉ thêm biến mới vào đó khi giá trị được dùng ở nhiều nơi.
- **Dùng biến**, không viết giá trị cứng: `--space-*`, `--text-*`, `--radius`, `--ink`, `--ink-soft`, `--line`, `--accent`, `--paper`, `--surface`.
- **Màu trạng thái** chỉ lấy từ `--conf-*-{fg,bg}` (nhãn tin cậy) và `--compat-*-{fg,bg}` (tương thích). Thêm hoặc đổi màu thì `lib/tokens.test.ts` phải còn qua (tương phản ≥ 4.5:1, sáng và tối).
- **Không chỉ dựa vào màu**: nhãn và trạng thái luôn có chữ (ví dụ "Chưa xác minh"), có thể thêm biểu tượng.
- **Chữ trên giao diện bằng tiếng Việt**; tên component, prop, class bằng tiếng Anh.
- **Server Component mặc định.** Chỉ thêm `"use client"` khi cần state/sự kiện, và đặt ranh giới client càng thấp càng tốt. Đọc `node_modules/next/dist/docs/` trước khi dùng API Next (metadata, `generateStaticParams`, `next/dynamic`...).
- three.js chỉ tải qua `next/dynamic` ở nơi cần 3D (F10).

## Quy định riêng của dự án

- Giá trị `null` hiển thị rõ "Chưa có dữ liệu", không để trống hay "—".
- Mỗi thông số hiển thị kèm nhãn tin cậy và link nguồn.
- Thông tin `unverified` có cảnh báo; vị trí `unverified` trên sơ đồ hiển thị mờ hoặc có ký hiệu cảnh báo.
- Sơ đồ/3D luôn có chú thích "sơ đồ minh họa, không phải bản vẽ kỹ thuật".
- Sơ đồ 2D sinh từ `layout` trong dữ liệu; không vẽ tay riêng cho model nào.
- Không có hướng dẫn tháo lắp; chỉ link tài liệu chính thức.

## Khả năng truy cập và responsive

- HTML đúng ngữ nghĩa: `<table>` cho bảng thông số, `<button>` cho hành động, `<label>` cho ô nhập.
- Dùng được bằng bàn phím; giữ `:focus-visible` đã có trong globals.
- SVG tương tác: phần tử bấm được có `role="button"`, `tabIndex={0}`, `aria-label`, xử lý Enter/Space.
- Thiết kế cho màn hình hẹp trước (khoảng 360px); bảng rộng thì cho cuộn ngang hoặc chuyển thành danh sách.
- Tôn trọng `prefers-reduced-motion` và `prefers-color-scheme`.

## Kiểm tra

1. Chạy skill `verify`.
2. `npm run build && npm start`, gọi trang bị ảnh hưởng để chắc chắn hiển thị (status 200, có nội dung mong đợi).
3. Nếu có công cụ trình duyệt: xem ở bề rộng 360px và 1280px, chế độ sáng và tối. Không có thì nói rõ trong báo cáo là chưa kiểm tra giao diện bằng mắt.
