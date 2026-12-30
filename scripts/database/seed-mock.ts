import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Client } from "pg";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("缺少 DATABASE_URL");
  }

  const sql = await readFile(resolve(process.cwd(), "scripts/database/seed_mock_100.sql"), "utf8");
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query(sql);
    const tables = [
      "users",
      "suppliers",
      "supplier_categories",
      "supplier_contacts",
      "supplier_addresses",
      "supplier_qualifications",
      "supplier_ratings",
      "files",
      "audit_logs"
    ];
    for (const table of tables) {
      await client.query(
        `SELECT setval(
           pg_get_serial_sequence('${table}', 'id'),
           COALESCE((SELECT MAX(id) FROM ${table}), 1),
           (SELECT COUNT(*) > 0 FROM ${table})
         )`
      );
    }
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    await client.end();
  }

  console.log("已导入 100 家 Mock 供应商及关联数据");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
