import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(new URL("../../package.json", import.meta.url));
const { Client } = require("pg");

function parseArguments(argv) {
  const args = new Map();
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (!argument.startsWith("--")) continue;
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      args.set(argument.slice(2), "true");
      continue;
    }
    args.set(argument.slice(2), next);
    index += 1;
  }
  return args;
}

function isReadyRecord(record) {
  return record.reviewStatus === "ready"
    && Array.isArray(record.issues)
    && record.issues.every((issue) => issue.severity === "info");
}

function isStrictComplete(record) {
  return isReadyRecord(record)
    && record.issues.length === 0
    && Boolean(record.name)
    && Boolean(record.creditCode)
    && Boolean(record.phone)
    && Boolean(record.province)
    && Boolean(record.city)
    && Boolean(record.district)
    && Boolean(record.address)
    && Boolean(record.primaryCategory)
    && Boolean(record.legalRepresentative)
    && Boolean(record.businessScope)
    && record.establishedYear !== null
    && Boolean(record.employeeCount?.display)
    && Boolean(record.intro);
}

function categoryCode(name) {
  const hash = createHash("sha256").update(name).digest("hex").slice(0, 8).toUpperCase();
  return `SHOPCAT_${hash}`;
}

function supplierNotes(record) {
  return [
    record.intro,
    `数据来源：shops.json`,
    `来源记录ID：${record.sourceId}`,
    record.establishedYear ? `成立年份：${record.establishedYear}` : null,
    record.employeeCount?.display ? `员工人数：${record.employeeCount.display}` : null,
    "该记录由外部商户资料清洗后导入，尚未完成工商与资质核验。"
  ].filter(Boolean).join("\n\n");
}

async function nextSupplierNumber(client) {
  const result = await client.query(
    `SELECT COALESCE(MAX(SUBSTRING(supplier_code FROM 6)::int), 0)::int AS max_number
     FROM suppliers
     WHERE supplier_code ~ '^SHOP-[0-9]{6}$'`
  );
  return result.rows[0].max_number + 1;
}

async function findOrCreateCategory(client, name) {
  const existing = await client.query(
    `SELECT id FROM supplier_categories WHERE name = $1 ORDER BY id LIMIT 1`,
    [name]
  );
  if (existing.rows[0]) {
    return { id: existing.rows[0].id, created: false };
  }
  const created = await client.query(
    `INSERT INTO supplier_categories (code, name, sort_order, is_active)
     VALUES ($1, $2, 0, true)
     RETURNING id`,
    [categoryCode(name), name]
  );
  return { id: created.rows[0].id, created: true };
}

async function main() {
  const args = parseArguments(process.argv.slice(2));
  const inputPath = args.get("input");
  if (!inputPath) {
    console.error("用法：node --env-file-if-exists=infra/.env scripts/tooling/import-shops-ready.mjs --input <shops.cleaned.json> [--scope ready|strict-complete] [--output <result.json>]");
    process.exitCode = 1;
    return;
  }

  const records = JSON.parse(await readFile(path.resolve(inputPath), "utf8"));
  if (!Array.isArray(records)) throw new Error("输入 JSON 的根节点必须是数组");
  const scope = args.get("scope") ?? "ready";
  if (!["ready", "strict-complete"].includes(scope)) {
    throw new Error("scope 只支持 ready 或 strict-complete");
  }
  const readyRecords = records.filter(scope === "ready" ? isReadyRecord : isStrictComplete);
  if (readyRecords.some((record) => !record.name)) {
    throw new Error("待导入数据中存在缺少名称的记录");
  }
  const creditCodes = readyRecords.map((record) => record.creditCode).filter(Boolean);
  if (new Set(creditCodes).size !== creditCodes.length) {
    throw new Error("待导入数据中存在重复信用代码");
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query("BEGIN");
    const adminResult = await client.query(
      `SELECT id FROM users
       WHERE role = 'admin' AND status = 'active'
       ORDER BY id
       LIMIT 1`
    );
    const admin = adminResult.rows[0];
    if (!admin) throw new Error("未找到可用的系统管理员");

    const existingSuppliers = await client.query(
      `SELECT id, supplier_code, credit_code
       FROM suppliers
       WHERE credit_code = ANY($1::text[])`,
      [creditCodes]
    );
    const existingByCreditCode = new Map(
      existingSuppliers.rows.map((supplier) => [supplier.credit_code, supplier])
    );

    let nextNumber = await nextSupplierNumber(client);
    const imported = [];
    const skipped = [];
    let categoriesCreated = 0;
    let addressesCreated = 0;
    let contactsCreated = 0;

    for (const record of readyRecords) {
      const existing = record.creditCode ? existingByCreditCode.get(record.creditCode) : null;
      if (existing) {
        skipped.push({
          sourceId: record.sourceId,
          reason: "credit_code_exists",
          supplierId: existing.id,
          supplierCode: existing.supplier_code
        });
        continue;
      }

      const supplierCode = `SHOP-${String(nextNumber).padStart(6, "0")}`;
      nextNumber += 1;
      const category = record.primaryCategory
        ? await findOrCreateCategory(client, record.primaryCategory)
        : null;
      if (category?.created) categoriesCreated += 1;

      const supplierResult = await client.query(
        `INSERT INTO suppliers (
           supplier_code, name, credit_code, country, province, city, address,
           legal_representative, business_scope, status, status_reason, risk_level,
           source, notes, created_by, updated_by
         )
         VALUES (
           $1, $2, $3, '中国', $4, $5, $6,
           $7, $8, 'inactive', '外部资料导入，合作状态待确认', 'low',
           'shops.json', $9, $10, $10
         )
         RETURNING id`,
        [
          supplierCode,
          record.name,
          record.creditCode ?? null,
          record.province ?? null,
          record.city ?? null,
          record.address ?? null,
          record.legalRepresentative ?? null,
          record.businessScope ?? null,
          supplierNotes(record),
          admin.id
        ]
      );
      const supplierId = supplierResult.rows[0].id;

      if (category) {
        await client.query(
          `INSERT INTO supplier_category_rel (supplier_id, category_id, is_primary)
           VALUES ($1, $2, true)`,
          [supplierId, category.id]
        );
      }
      if (record.address) {
        await client.query(
          `INSERT INTO supplier_addresses (
             supplier_id, address_type, country, province, city, district,
             detail, is_default
           )
           VALUES ($1, 'office', '中国', $2, $3, $4, $5, true)`,
          [
            supplierId,
            record.province ?? null,
            record.city ?? null,
            record.district ?? null,
            record.address
          ]
        );
        addressesCreated += 1;
      }
      if (record.phone) {
        await client.query(
          `INSERT INTO supplier_contacts (
             supplier_id, name, title, phone, is_primary, is_active, notes
           )
           VALUES ($1, '公开联系电话', '商户公开电话', $2, true, true, $3)`,
          [
            supplierId,
            record.phone,
            "来源：shops.json；尚未确认具体联系人。"
          ]
        );
        contactsCreated += 1;
      }

      imported.push({
        sourceId: record.sourceId,
        supplierId,
        supplierCode,
        name: record.name,
        creditCode: record.creditCode,
        category: record.primaryCategory ?? null,
        phone: record.phone ?? null
      });
    }

    if (imported.length > 0) {
      await client.query(
        `INSERT INTO audit_logs (actor_id, action, entity_type, changes, request_source)
         VALUES ($1, 'suppliers_imported', 'supplier', $2::jsonb, $3)`,
        [
          admin.id,
          JSON.stringify({
            source: "shops.json",
            selection: scope === "ready" ? "ready" : "strict_complete",
            total: readyRecords.length,
            imported: imported.length,
            skipped: skipped.length,
            categoriesCreated,
            addressesCreated,
            contactsCreated
          }),
          "scripts/tooling/import-shops-ready.mjs"
        ]
      );
    }

    await client.query("COMMIT");
    const result = {
      importedAt: new Date().toISOString(),
      selection: {
        scope,
        criteria: scope === "ready"
          ? "无错误、无警告的记录；允许缺失可选档案字段"
          : "无错误、无警告，且名称、有效信用代码、电话、省市区详细地址、分类、法定代表人、经营范围、成立年份、员工人数和简介全部齐全",
        matched: readyRecords.length
      },
      importedCount: imported.length,
      skippedCount: skipped.length,
      categoriesCreated,
      addressesCreated,
      contactsCreated,
      imported,
      skipped
    };
    if (args.get("output")) {
      await writeFile(path.resolve(args.get("output")), JSON.stringify(result, null, 2), "utf8");
    }
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
