// Hook PostToolUse: định dạng bằng Prettier file mà Claude vừa sửa.
// Đọc JSON từ stdin (tool_input.file_path). File bị .prettierignore hoặc
// không phải loại Prettier hỗ trợ sẽ được bỏ qua. Không bao giờ chặn agent.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const prettierBin = path.join(projectDir, "node_modules", "prettier", "bin", "prettier.cjs");

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  try {
    const filePath = JSON.parse(raw)?.tool_input?.file_path;
    if (!filePath || !existsSync(prettierBin)) return;
    // Gọi thẳng node + prettier, không qua shell: an toàn với đường dẫn có dấu cách.
    const result = spawnSync(
      process.execPath,
      [prettierBin, "--write", "--ignore-unknown", "--log-level", "warn", filePath],
      { cwd: projectDir, stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" }
    );
    if (result.status !== 0 && result.stderr) process.stderr.write(`[format-file] ${result.stderr}`);
  } catch (err) {
    process.stderr.write(`[format-file] bỏ qua: ${err.message}\n`);
  }
});
