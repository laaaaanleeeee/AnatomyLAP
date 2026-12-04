# AnatomyLAP: hướng dẫn cho agent

Công cụ tiếng Việt giúp tra cứu laptop gaming nâng cấp được gì (RAM, SSD M.2, card Wi-Fi), linh kiện nào lắp được và nằm ở đâu. Mọi thông số đều có nguồn và nhãn độ tin cậy. Giao diện viết tiếng Việt; code, tên biến, commit message viết tiếng Anh.

Tài liệu kế hoạch nằm trong `docs/` (bị gitignore, chỉ có ở máy local):

- `SPEC.md`: đặc tả sản phẩm.
- `CHECKLIST-v1.md`: checklist theo feature F0–F10. Đây là căn cứ để biết việc cần làm tiếp.
- `DATA_GUIDE.md`: quy định nhập dữ liệu.

Đọc phần liên quan trước khi thay đổi hành vi của app. Nếu không có `docs/`, hỏi người dùng, không tự đoán.

## Nguyên tắc sản phẩm (bắt buộc)

1. **Dữ liệu là lõi.** Trang, sơ đồ, 3D và câu trả lời AI đều sinh ra từ `data/`. Không vẽ tay giao diện riêng cho từng model.
2. **Trung thực trước, đầy đủ sau.** Không bao giờ trình bày giá trị `unverified` hoặc `null` như đã biết. Trả lời "chưa đủ dữ liệu" còn hơn trả lời sai.
3. **Quy tắc kết luận, AI chỉ diễn đạt.** Kết luận tương thích luôn đến từ bộ quy tắc. LLM không tự đưa ra kết luận.
4. **Không hướng dẫn tháo lắp.** Chỉ dẫn link tới tài liệu chính thức.
5. **Không bịa thông số.** Không điền dữ liệu từ trí nhớ. Không có nguồn thì để `null` + `unverified`. Không sao chép ảnh, video, văn bản của bên thứ ba; chỉ ghi nguồn và link.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict). Xem khối Next.js ở cuối file: đọc `node_modules/next/dist/docs/` trước khi dùng API của Next.
- **Zod** cho schema dữ liệu; lấy kiểu bằng `z.infer`, không viết interface song song bằng tay.
- **Chỉ dùng CSS thuần, không dùng Tailwind hay CSS-in-JS.** Biến (token) trong `app/globals.css`, mỗi component một file `*.module.css`.
- Test bằng Vitest; ESLint 9 (flat config) + Prettier.
- Dữ liệu: file JSON trong `data/models/`, MVP chưa dùng database.
- Sơ đồ 2D: SVG sinh bằng React. 3D (tùy chọn, F10): three.js + React Three Fiber + drei.
- Deploy: Vercel; analytics: `@vercel/analytics` (không dùng cookie). Nhà cung cấp LLM: chưa chốt, không tự chọn khi chưa hỏi.

## Lệnh

Node ≥ 24.15 (`.nvmrc`).

```bash
npm run dev             # chạy dev server
npm run typecheck       # tsc --noEmit
npm run lint            # eslint .
npm run format          # prettier --write . (format:check để chỉ kiểm tra)
npm test                # vitest run (test:watch để chạy liên tục)
npm run validate-data   # kiểm tra data/models/*.json
npm run build           # build production
```

CI (`.github/workflows/ci.yml`) chạy theo thứ tự: typecheck → lint → format:check → validate-data → test → build. Chạy đúng chuỗi này ở máy trước khi coi là xong. Khi có lỗi, dùng skill `verify` để chẩn đoán.

**Lỗi hay gặp trên Windows:** nếu Vitest báo lỗi ở mọi file test với `Cannot read properties of undefined (reading 'config')`, nghĩa là shell đang ở `d:\AnatomyLAP` (ổ đĩa chữ thường). Chạy từ `D:\AnatomyLAP`; đây không phải lỗi cấu hình.

## MCP và cấu hình Claude Code

- **`.mcp.json` → `next-devtools`** (gói `next-devtools-mcp`): nối agent với dev server Next qua `/_next/mcp`. Cần `npm run dev` đang chạy. Dùng `nextjs_index` để tìm server, rồi `nextjs_call` với `get_routes`, `get_compilation_issues`, `compile_route`, `get_logs`, `get_errors`. Muốn có `get_errors` và `get_page_metadata` thì trang phải đang mở trong trình duyệt. Khi đang sửa code, ưu tiên `compile_route` thay vì chạy `next build`.
- **`.claude/settings.json`** (dùng chung, có commit):
  - `permissions.allow`: các lệnh npm/git/gh chỉ đọc hoặc kiểm tra, chạy không cần hỏi.
  - `permissions.deny`: chặn đọc `.env`/`.env.local`, chặn `git push --force`, push thẳng `main`, `git reset --hard`.
  - Hook `PostToolUse` (`.claude/hooks/format-file.mjs`): mỗi lần sửa file sẽ tự chạy Prettier cho file đó (bỏ qua file trong `.prettierignore`). Hook không bao giờ chặn agent.
- Cài đặt riêng từng máy đặt trong `.claude/settings.local.json` (đã gitignore).
- Chưa cài MCP nào khác. Thêm khi tới feature cần: trình duyệt/Playwright (F3/F5, kiểm tra trên điện thoại), Vercel (sau khi nối repo), nhà cung cấp LLM (F9). Không thêm MCP khi chưa có việc cụ thể.

## Cấu trúc thư mục

```
app/                    route (App Router); app/models/[slug]/ là trang model (SSG)
components/             component React, mỗi component có file .module.css riêng
lib/                    kiểu dữ liệu, đọc dữ liệu, nhãn tin cậy, quy tắc tương thích; *.test.ts đặt cạnh code
data/models/            mỗi model một file JSON
scripts/validate-data.mjs
public/models/          file GLB (sau này)
.claude/skills/         skill cho agent (xem bên dưới)
.claude/hooks/          hook của Claude Code (định dạng file sau khi sửa)
.claude/settings.json   quyền và hook dùng chung
.mcp.json               MCP server của dự án (next-devtools)
```

## Quy ước

- **CSS:** dùng biến (`--space-*`, `--text-*`, `--radius`, màu) thay cho giá trị cứng. Màu nhãn tin cậy: `--conf-{verified,vendor,reference,unverified}-{fg,bg}`; màu trạng thái tương thích: `--compat-{compatible,caution,incompatible,unknown}-{fg,bg}`. Mỗi màu `-fg` phải đạt tương phản ≥ 4.5:1 trên `-bg` tương ứng và trên `--paper`, ở cả chế độ sáng và tối; `lib/tokens.test.ts` kiểm tra điều này.
- **Nhãn tin cậy:**
  - `verified`: cần ghi ai xác minh và ngày xác minh.
  - `vendor`: cần ≥ 1 nguồn `vendor-doc`.
  - `reference`: cần ≥ 2 nguồn độc lập thống nhất.
  - Còn lại là `unverified`. Nguồn mâu thuẫn → ghi cả hai giá trị vào ghi chú và gắn `unverified`.
- **Kết quả tương thích** có 4 trạng thái: lắp được / có lưu ý / không lắp được / chưa đủ dữ liệu. Đầu vào `null` hoặc `unverified` không bao giờ cho ra "lắp được". Kết quả mang nhãn thấp nhất trong các thông số đã dùng.
- **Test:** mọi quy tắc và ràng buộc schema đều phải có test đơn vị, kể cả ca thiếu dữ liệu và ca `unverified`.
- Giao diện phải dùng tốt trên điện thoại (điều kiện chuyển giai đoạn của F3/F5).

## Quy trình Git

- Không commit thẳng vào `main`. Tạo nhánh `feature/<fN>-<tên-ngắn>` (ví dụ `feature/f1-zod-schema`), mở PR vào `main`.
- Commit theo conventional commits, scope là feature: `feat(f1): ...`, `fix(f4): ...`, `chore: ...`.
- Commit khi người dùng yêu cầu hoặc ở cuối quy trình của skill; chỉ push và mở PR khi người dùng yêu cầu.
- Không commit file `.env*` hay khóa API.

## Skill

Các quy trình dùng lại nằm trong `.claude/skills/<tên>/SKILL.md`. Claude Code tự nạp; agent khác hãy mở file và làm theo khi việc khớp.

| Skill | Dùng khi |
|---|---|
| [`implement-feature`](.claude/skills/implement-feature/SKILL.md) | Làm một feature trong checklist ("làm F1", "thực hiện F4") hoặc một mục lẻ |
| [`add-laptop-model`](.claude/skills/add-laptop-model/SKILL.md) | Thêm model laptop mới, hoặc điền/cập nhật dữ liệu một model trong `data/models/` |
| [`schema-change`](.claude/skills/schema-change/SKILL.md) | Thêm/sửa trường hoặc ràng buộc trong schema dữ liệu (Zod), cập nhật validate-data và dữ liệu cũ |
| [`compat-rule`](.claude/skills/compat-rule/SKILL.md) | Viết hoặc sửa quy tắc kiểm tra tương thích (RAM, SSD, Wi-Fi) |
| [`ui-component`](.claude/skills/ui-component/SKILL.md) | Tạo hoặc sửa component/trang giao diện (bảng thông số, badge, sơ đồ 2D, form) |
| [`verify`](.claude/skills/verify/SKILL.md) | Chạy toàn bộ kiểm tra như CI; chẩn đoán và sửa lỗi build/test/lint/dữ liệu |

## Giao tiếp với người dùng

Người dùng viết tiếng Việt; trả lời bằng tiếng Việt. Cuối mỗi việc, báo cáo: đã làm gì, kết quả các bước kiểm tra, các quyết định tự đưa ra, và việc còn lại cho người dùng (việc cần dashboard, tài khoản hoặc máy thật).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
