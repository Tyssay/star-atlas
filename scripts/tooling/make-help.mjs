import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const colorful = !("NO_COLOR" in process.env) && process.env.FORCE_COLOR !== "0" &&
  (Boolean(process.stdout.isTTY) || Boolean(process.env.FORCE_COLOR));
const paint = (code, text) => colorful ? `\x1b[${code}m${text}\x1b[0m` : text;
const cyan = text => paint(36, text);
const green = text => paint(32, text);
const yellow = text => paint(33, text);
const columns = text => [...text].reduce((total, char) => total + (/[^\u0000-\u00ff]/.test(char) ? 2 : 1), 0);
function centered(text, width) {
  const left = Math.max(0, Math.floor((width - columns(text)) / 2));
  return " ".repeat(left) + text + " ".repeat(Math.max(0, width - columns(text) - left));
}
function banner(title) {
  const width = 76;
  console.log(cyan("╔" + "═".repeat(width) + "╗"));
  console.log(cyan("║" + centered(title, width) + "║"));
  console.log(cyan("║" + centered("星谱 · 供应商主数据与五星评级", width) + "║"));
  console.log(cyan("╚" + "═".repeat(width) + "╝"));
}
function command(label, description, width = 23) {
  console.log("  " + cyan(label.padEnd(width)) + " - " + description);
}

banner(process.argv.includes("--info") ? "StarAtlas · 项目信息" : "StarAtlas · Makefile 帮助");
if (process.argv.includes("--info")) {
  const git = args => { try { return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return "unknown"; } };
  console.log();
  console.log(green("📌 项目信息"));
  command("branch", git(["branch", "--show-current"]));
  command("commit", git(["rev-parse", "--short", "HEAD"]));
  command("node", process.version);
  command("config", "infra/.env + infra/.env.example");
  command("infra", "infra/Dockerfile + infra/docker-compose.yml");
  command("database", "scripts/database/{schema,seed_mock_100}.sql");
  process.exit(0);
}

console.log("\n" + green("🚀 快速开始"));
command("make config", "首次运行：从模板生成 infra/.env", 36);
command("make infra-up", "启动 PostgreSQL、MinIO", 36);
command("make db-migrate", "执行数据库迁移", 36);
command("make db-seed-mock", "写入 100 家供应商 Mock 数据", 36);
command("make db-seed-admin", "创建或重置管理员账号", 36);
command("make dev", "启动开发服务（http://localhost:3000）", 36);
console.log("  " + yellow("生产运行请依次执行 make build 与 make start，详见 README。"));

const lines = readFileSync(path.join(root, "scripts/Makefile"), "utf8").split(/\r?\n/);
for (const line of lines) {
  const section = line.match(/^##@\s+(.+)$/);
  if (section) { console.log("\n" + green(section[1])); continue; }
  const target = line.match(/^([a-z][a-z0-9-]*):[^#]*##\s+(.+)$/);
  if (target) command(target[1], target[2]);
}
console.log("\n  " + yellow("make setup 等同于 make config；infra/.env 不进入 Git。"));
