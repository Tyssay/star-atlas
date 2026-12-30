import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const target = path.join(root, "infra/.env");
const example = path.join(root, "infra/.env.example");

if (existsSync(target)) {
  console.log("infra/.env 已存在，保留现有配置。");
  process.exit(0);
}
if (!existsSync(example)) {
  console.error("缺少 infra/.env.example，无法生成本地配置。");
  process.exit(1);
}
copyFileSync(example, target);
console.log("已根据 infra/.env.example 生成 infra/.env；请按需修改后再启动服务。");
