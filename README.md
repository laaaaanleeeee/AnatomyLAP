# AnatomyLAP

Công cụ tra cứu nâng cấp laptop gaming bằng tiếng Việt: máy nâng cấp được gì, linh kiện nào lắp được, linh kiện nằm ở đâu. Mọi thông số đều có nguồn và nhãn độ tin cậy.

> **Trạng thái:** khung dự án (giai đoạn 0). Dữ liệu và mô hình 3D hiện là placeholder, **chưa có thông số thật**.

Model thử nghiệm đầu tiên: **MSI Katana GF66 11UC**.

## Phạm vi MVP

- Bảng "máy này nâng cấp được gì" cho RAM, SSD M.2, card Wi-Fi; mỗi thông số có nguồn và nhãn độ tin cậy.
- Kiểm tra tương thích theo quy tắc: lắp được / có lưu ý / không lắp được / chưa đủ dữ liệu.
- Sơ đồ vị trí linh kiện sinh từ dữ liệu: 2D trước, 3D xếp tầng sau (nếu người dùng cần).
- Trợ lý AI ở giai đoạn sau: chỉ trích xuất câu hỏi và diễn đạt, kết luận do bộ quy tắc đưa ra.
- Chưa có hướng dẫn tháo lắp. Mỗi linh kiện chỉ dẫn tới tài liệu chính thức.

Chi tiết trong [`docs/SPEC.md`](docs/SPEC.md).

## Bắt đầu

Yêu cầu: Node.js 24.15 trở lên (xem `.nvmrc`).

```bash
npm install
npm run dev
```

Mở http://localhost:3000.

Các lệnh khác:

```bash
npm run typecheck       # kiểm tra kiểu TypeScript
npm run lint            # ESLint
npm run format          # định dạng code bằng Prettier (format:check để chỉ kiểm tra)
npm test                # chạy test (Vitest); test:watch để chạy liên tục
npm run validate-data   # kiểm tra dữ liệu model
npm run build           # build production
```

## CI và deploy

- Mỗi lần push và mỗi PR, GitHub Actions (`.github/workflows/ci.yml`) chạy: `typecheck` → `lint` → `format:check` → `validate-data` → `test` → `build`.
- Vercel tự deploy khi repo được kết nối: nhánh `main` lên production, mỗi PR có link xem trước.
- Analytics: Vercel Web Analytics (không dùng cookie), chỉ gửi dữ liệu khi chạy trên Vercel.

## Quy ước CSS

CSS thuần, không dùng framework. `app/globals.css` chỉ chứa biến (màu, khoảng cách, font), reset và kiểu chữ cơ bản. Kiểu của từng component để trong file `*.module.css` cạnh component. Màu nhãn tin cậy (`--conf-*`) và trạng thái tương thích (`--compat-*`) dùng chung toàn site; test `lib/tokens.test.ts` kiểm tra độ tương phản ≥ 4.5:1 ở cả chế độ sáng và tối.

## Cấu trúc thư mục

```
app/                  Trang (Next.js App Router)
  models/[slug]/      Trang xem 3D theo model
components/
  ExplodedViewer.tsx  Trình xem 3D xếp tầng (khối placeholder)
  ComponentPanel.tsx  Panel thông tin linh kiện + nhãn tin cậy
lib/
  schema.ts           Schema Zod của dữ liệu (nguồn sự thật duy nhất)
  types.ts            Kiểu TypeScript sinh từ schema (z.infer)
  validate.ts         Kiểm tra một file model, thông báo lỗi theo đường dẫn trường
  data.ts             Đọc và kiểm tra dữ liệu từ data/models khi build
  model-view.ts       Nhãn tiếng Việt và định dạng thông số để hiển thị
  confidence.ts       Nhãn và mô tả độ tin cậy
data/models/          Dữ liệu từng model (JSON)
public/models/        File GLB (sau này)
scripts/
  validate-data.ts    npm run validate-data (Node chạy thẳng file .ts)
docs/
  SPEC.md             Đặc tả và kế hoạch
  DATA_GUIDE.md       Hướng dẫn nhập dữ liệu
```

## Lộ trình

- [x] Khung repo, trình xem thử nghiệm
- [ ] GĐ0: mô hình dữ liệu nhãn theo từng thông số; dữ liệu Katana GF66 11UC có nguồn
- [ ] GĐ1: trang model, kiểm tra tương thích theo quy tắc, sơ đồ 2D
- [ ] GĐ2: thử nghiệm người dùng vòng 1
- [ ] GĐ3: mở rộng 3–5 model, đo giờ công
- [ ] GĐ4: dữ liệu linh kiện và trợ lý AI
- [ ] GĐ5: 3D xếp tầng sinh từ dữ liệu (tùy kết quả GĐ2)
- [ ] GĐ6: beta kín vòng 2 và đánh giá

## Lưu ý

Mô hình mang tính minh họa, không phải bản vẽ kỹ thuật. Không sao chép ảnh, video, văn bản của bên thứ ba; chỉ ghi nguồn và liên kết. Chưa chọn giấy phép (license) cho repo.
