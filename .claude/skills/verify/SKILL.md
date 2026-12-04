---
name: verify
description: Chạy toàn bộ chuỗi kiểm tra giống CI của AnatomyLAP (typecheck, lint, format, validate-data, test, build), chẩn đoán và sửa lỗi. Dùng trước khi commit, khi CI GitHub Actions báo đỏ, hoặc khi người dùng nói "kiểm tra lại", "sao build lỗi", "test fail", "debug giúp".
---

# Kiểm tra và chẩn đoán lỗi

## 1. Chạy đúng thứ tự CI

```bash
npm run typecheck && npm run lint && npm run format:check && npm run validate-data && npm test && npm run build
```

Dừng ở bước lỗi đầu tiên, sửa, rồi chạy lại từ bước đó. Đừng chạy bước sau khi bước trước còn đỏ.

Nếu CI trên GitHub đỏ còn ở máy xanh: xem log bằng `gh run list` và `gh run view <id> --log-failed`.

**Lỗi lúc chạy (runtime) hoặc lỗi trang khi dev:** nếu có MCP `next-devtools` và `npm run dev` đang chạy, gọi `nextjs_index` rồi `nextjs_call`:

- `get_compilation_issues`: lỗi biên dịch của mọi route, không cần mở trình duyệt.
- `compile_route` với route cụ thể (ví dụ `/models/[slug]`): kiểm tra nhanh thay cho `next build` khi đang sửa.
- `get_errors`: lỗi runtime kèm stack trace đã map về source (cần trang đang mở trong trình duyệt).
- `get_logs`: đường dẫn file log có console của trình duyệt và output của server.

Dùng MCP thì vẫn phải chạy đủ chuỗi CI ở trên trước khi coi là xong.

## 2. Bảng chẩn đoán

| Triệu chứng                                                                                                | Nguyên nhân thường gặp                                                                                                          | Cách xử lý                                                                                                  |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Vitest lỗi mọi file: `Cannot read properties of undefined (reading 'config')`                              | Shell ở `d:\AnatomyLAP` (ổ đĩa chữ thường) trên Windows                                                                         | Chạy từ `D:\AnatomyLAP`. Không sửa config                                                                   |
| `format:check` lỗi nhưng code trông bình thường                                                            | Xuống dòng CRLF hoặc chưa chạy Prettier                                                                                         | `npm run format`; `.gitattributes` đã ép LF, nếu file cũ còn CRLF thì `git add --renormalize .`             |
| `validate-data` lỗi                                                                                        | Dữ liệu vi phạm quy định nhãn/nguồn                                                                                             | Sửa **dữ liệu** cho đúng (hạ nhãn xuống `unverified`, thêm nguồn thật). Không nới lỏng validator để cho qua |
| `validate-data` báo `ERR_MODULE_NOT_FOUND`, `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX` hoặc không tìm thấy export | File trong `lib/` mà script dùng import thiếu đuôi `.ts`, dùng alias `@/`, import kiểu không có `import type`, hoặc dùng `enum` | Sửa import theo quy định trong AGENTS.md (mục Quy ước)                                                      |
| Build lỗi `ENOENT ... data/models`                                                                         | Thư mục `data/` không có trong checkout                                                                                         | Kiểm tra `data/` không bị `.gitignore` và đã có trong repo (báo người dùng nếu cần commit)                  |
| Build/typecheck lỗi API Next                                                                               | Dùng API kiểu Next cũ                                                                                                           | Đọc `node_modules/next/dist/docs/`; chú ý `params` là Promise, `next lint` đã bị bỏ                         |
| Test `tokens.test.ts` lỗi                                                                                  | Màu mới không đủ tương phản                                                                                                     | Chỉnh màu `-fg`/`-bg` trong `globals.css` đến khi ≥ 4.5:1                                                   |
| Hook Prettier báo `[format-file]` trong log                                                                | `node_modules` chưa cài hoặc file có lỗi cú pháp                                                                                | `npm install`; sửa lỗi cú pháp (hook không chặn agent, chỉ báo)                                             |
| `npm ci` lỗi trên CI                                                                                       | `package-lock.json` lệch với `package.json`                                                                                     | Chạy `npm install` ở máy, báo người dùng commit lại lock file                                               |
| Lỗi phiên bản Node                                                                                         | Node < 24.15                                                                                                                    | Dùng phiên bản trong `.nvmrc`                                                                               |

## 3. Nguyên tắc khi sửa

- Sửa nguyên nhân gốc, không tắt rule, không thêm `// @ts-ignore`, `eslint-disable` hay `.skip` để cho qua. Nếu thật sự cần, giải thích lý do trong comment và báo người dùng.
- Không xóa hay sửa test để nó qua, trừ khi test sai so với SPEC; khi đó nói rõ.
- Không sửa dữ liệu bằng giá trị đoán để `validate-data` qua.

## 4. Báo cáo (tiếng Việt)

Bảng từng bước: đạt / lỗi, kèm số test và các route được build. Với mỗi lỗi đã sửa: triệu chứng → nguyên nhân → cách sửa. Lỗi chưa sửa được thì dán đoạn log liên quan.
