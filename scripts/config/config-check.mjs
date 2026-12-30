import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const failures = [];
const envPath = path.join(root, "infra/.env");
const values = {};

if (!existsSync(envPath)) {
  failures.push("缺少 infra/.env，请先执行 make config");
} else {
  for (const [index, raw] of readFileSync(envPath, "utf8").split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) { failures.push(`infra/.env 第 ${index + 1} 行格式错误`); continue; }
    let value = match[2].trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    values[match[1]] = value;
  }
}

const required = [
  "DATABASE_URL",
  "AUTH_SECRET",
  "APP_URL",
  "STORAGE_ENDPOINT",
  "STORAGE_BUCKET",
  "STORAGE_ACCESS_KEY",
  "STORAGE_SECRET_KEY",
  "ADMIN_USERNAME",
  "ADMIN_PASSWORD"
];
for (const key of required) {
  if (!values[key]) failures.push(`缺少 ${key}，请在 infra/.env 中配置`);
}
if (values.DATABASE_URL && !values.DATABASE_URL.startsWith("postgresql://")) {
  failures.push("DATABASE_URL 必须以 postgresql:// 开头");
}
if (values.AUTH_SECRET && Buffer.byteLength(values.AUTH_SECRET, "utf8") < 32) {
  failures.push("AUTH_SECRET 长度不能少于 32 个字节");
}

if (!failures.length) {
  try {
    execFileSync("docker", ["compose", "--env-file", "infra/.env", "-f", "infra/docker-compose.yml", "config", "--quiet"], {
      cwd: root, env: { ...process.env, ...values }, stdio: ["ignore", "pipe", "pipe"], timeout: 15000
    });
  } catch {
    failures.push("Compose 校验失败；请检查 Docker、infra/docker-compose.yml 与 infra/.env");
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("配置检查通过：infra/.env 必填变量与 Compose 配置有效（未输出密钥）。");
