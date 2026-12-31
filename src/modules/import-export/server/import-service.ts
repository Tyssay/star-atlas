import { Prisma } from "@prisma/client";
import * as XLSX from "xlsx";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { RISK_LEVELS, SUPPLIER_STATUSES } from "@/shared/lib/domain";
import { ValidationError } from "@/shared/lib/errors";

interface ImportColumn {
  key: string;
  label: string;
  required: boolean;
  description: string;
  example: string;
}

const COLUMNS: ImportColumn[] = [
  {
    key: "supplier_code",
    label: "供应商编号",
    required: true,
    description: "供应商唯一编号，3–20 位；不能与系统中已有供应商或其他行重复",
    example: "SUP-000101"
  },
  {
    key: "name",
    label: "供应商名称",
    required: true,
    description: "供应商全称，2–200 字",
    example: "示例科技有限公司"
  },
  {
    key: "short_name",
    label: "简称",
    required: false,
    description: "供应商简称，最多 100 字",
    example: "示例科技"
  },
  {
    key: "credit_code",
    label: "统一社会信用代码",
    required: true,
    description: "18 位统一社会信用代码；不能与系统中已有供应商或其他行重复",
    example: "91310000MA1K000000"
  },
  {
    key: "primary_category_name",
    label: "主营分类",
    required: true,
    description: "须与系统「分类管理」中已启用的分类名称完全一致",
    example: "电子元器件"
  },
  {
    key: "province",
    label: "省/直辖市",
    required: false,
    description: "供应商所在省或直辖市",
    example: "上海市"
  },
  {
    key: "city",
    label: "城市",
    required: false,
    description: "供应商所在城市",
    example: "上海市"
  },
  {
    key: "address",
    label: "地址",
    required: false,
    description: "详细地址；填写后会自动生成默认地址",
    example: "浦东新区示例路 100 号"
  },
  {
    key: "website",
    label: "官网",
    required: false,
    description: "供应商官网地址，以 http:// 或 https:// 开头",
    example: "https://example.com"
  },
  {
    key: "company_type",
    label: "企业类型",
    required: false,
    description: "企业类型，最多 100 字",
    example: "有限责任公司"
  },
  {
    key: "legal_representative",
    label: "法定代表人",
    required: false,
    description: "法定代表人姓名，最多 50 字",
    example: "张三"
  },
  {
    key: "registered_capital",
    label: "注册资本（元）",
    required: false,
    description: "数字，单位为元，不能为负数",
    example: "10000000"
  },
  {
    key: "established_date",
    label: "成立日期",
    required: false,
    description: "日期格式为 YYYY-MM-DD",
    example: "2020-01-31"
  },
  {
    key: "business_scope",
    label: "经营范围",
    required: false,
    description: "经营范围描述，最多 5000 字",
    example: "电子元器件研发、生产与销售"
  },
  {
    key: "status",
    label: "合作状态",
    required: false,
    description: "可选值：active（合作中）、suspended（暂停合作）、inactive（已停用）、blacklisted（黑名单）；留空默认 active",
    example: "active"
  },
  {
    key: "status_reason",
    label: "状态说明",
    required: false,
    description: "合作状态的原因说明，最多 300 字",
    example: "年度评审通过"
  },
  {
    key: "risk_level",
    label: "风险等级",
    required: false,
    description: "可选值：low（低风险）、medium（中风险）、high（高风险）；留空默认 low",
    example: "low"
  },
  {
    key: "current_rating",
    label: "当前星级",
    required: false,
    description: "0–5 的整数；0 表示未评级，大于 0 时会生成一条历史评分记录",
    example: "4"
  },
  {
    key: "last_rated_at",
    label: "最近评级日期",
    required: false,
    description: "日期格式为 YYYY-MM-DD",
    example: "2026-01-15"
  },
  {
    key: "owner_name",
    label: "负责人",
    required: false,
    description: "供应商内部负责人姓名，最多 50 字",
    example: "李四"
  },
  {
    key: "source",
    label: "来源",
    required: false,
    description: "供应商来源，最多 50 字；留空默认「Excel 导入」",
    example: "展会"
  },
  {
    key: "onboarding_date",
    label: "准入日期",
    required: false,
    description: "日期格式为 YYYY-MM-DD",
    example: "2026-01-01"
  },
  {
    key: "primary_contact_name",
    label: "主联系人姓名",
    required: false,
    description: "填写后会自动创建主联系人",
    example: "王五"
  },
  {
    key: "primary_contact_title",
    label: "主联系人职务",
    required: false,
    description: "主联系人职务，最多 50 字",
    example: "销售经理"
  },
  {
    key: "primary_contact_phone",
    label: "主联系人电话",
    required: false,
    description: "主联系人电话，最多 30 字",
    example: "13800000000"
  },
  {
    key: "primary_contact_email",
    label: "主联系人邮箱",
    required: false,
    description: "主联系人邮箱地址",
    example: "contact@example.com"
  },
  {
    key: "primary_qualification_name",
    label: "主要资质名称",
    required: false,
    description: "填写后会自动创建一条资质记录",
    example: "ISO 9001 质量管理体系认证"
  },
  {
    key: "primary_qualification_no",
    label: "主要资质证书编号",
    required: false,
    description: "主要资质证书编号，最多 100 字",
    example: "ISO9001-2026-0001"
  },
  {
    key: "primary_qualification_expires_at",
    label: "主要资质到期日期",
    required: false,
    description: "日期格式为 YYYY-MM-DD",
    example: "2029-12-31"
  },
  {
    key: "notes",
    label: "备注",
    required: false,
    description: "补充说明，最多 5000 字",
    example: ""
  }
];

const COLUMN_BY_KEY = new Map(COLUMNS.map((column) => [column.key, column]));
const COLUMN_ALIASES = new Map<string, string>();
for (const column of COLUMNS) {
  COLUMN_ALIASES.set(column.key, column.key);
  COLUMN_ALIASES.set(column.label, column.key);
}

type ImportRow = Record<string, unknown>;

export interface ValidatedImportRow {
  rowNumber: number;
  data: ImportRow;
  errors: string[];
  duplicate: boolean;
  valid: boolean;
}

export interface ImportValidationResult {
  total: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  rows: ValidatedImportRow[];
  categories: { id: string; name: string }[];
}

function text(value: unknown) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function dateValue(value: unknown): Date | null | "invalid" {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "invalid" : value;
  const raw = text(value);
  const match = raw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (!match) return "invalid";
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return Number.isNaN(date.getTime()) ? "invalid" : date;
}

function numberValue(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function readImportRows(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new ValidationError({ file: "工作簿中没有工作表" });
  const rows = XLSX.utils.sheet_to_json<ImportRow>(workbook.Sheets[sheetName], {
    defval: "",
    raw: true
  });
  if (rows.length === 0) throw new ValidationError({ file: "导入文件中没有数据行" });
  if (rows.length > 2000) throw new ValidationError({ file: "单次最多导入 2000 行" });
  return rows.map((row) => {
    const normalized: ImportRow = {};
    for (const [header, value] of Object.entries(row)) {
      const key = COLUMN_ALIASES.get(header.trim());
      if (key) normalized[key] = value;
    }
    return normalized;
  });
}

export async function validateImportRows(rows: ImportRow[]): Promise<ImportValidationResult> {
  const supplierCodes = [...new Set(rows.map((row) => text(row.supplier_code)).filter(Boolean))];
  const creditCodes = [...new Set(rows.map((row) => text(row.credit_code)).filter(Boolean))];
  const [categories, existingSuppliers] = await Promise.all([
    prisma.supplierCategory.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
    supplierCodes.length === 0 && creditCodes.length === 0
      ? Promise.resolve([])
      : prisma.supplier.findMany({
          where: {
            OR: [
              ...(supplierCodes.length ? [{ supplierCode: { in: supplierCodes } }] : []),
              ...(creditCodes.length ? [{ creditCode: { in: creditCodes } }] : [])
            ]
          },
          select: { supplierCode: true, creditCode: true }
        })
  ]);
  const categoryByName = new Map(categories.map((category) => [category.name, category.id]));
  const existingCodes = new Set(existingSuppliers.map((item) => item.supplierCode));
  const existingCredits = new Set(existingSuppliers.map((item) => item.creditCode).filter(Boolean));
  const seenCodes = new Map<string, number>();
  const seenCredits = new Map<string, number>();

  const validated = rows.map((data, index): ValidatedImportRow => {
    const rowNumber = index + 2;
    const errors: string[] = [];
    let duplicate = false;
    const supplierCode = text(data.supplier_code);
    const creditCode = text(data.credit_code);
    const name = text(data.name);
    const categoryName = text(data.primary_category_name);
    const status = text(data.status) || "active";
    const risk = text(data.risk_level) || "low";
    const rating = numberValue(data.current_rating) ?? 0;

    if (!supplierCode) errors.push("供应商编号不能为空");
    if (!name) errors.push("供应商名称不能为空");
    if (!creditCode) errors.push("信用代码不能为空");
    if (!categoryName) errors.push("主营分类不能为空");
    else if (!categoryByName.has(categoryName)) errors.push(`分类“${categoryName}”不存在`);
    if (!(SUPPLIER_STATUSES as readonly string[]).includes(status)) errors.push("合作状态不合法");
    if (!(RISK_LEVELS as readonly string[]).includes(risk)) errors.push("风险等级不合法");
    if (!Number.isInteger(rating) || rating < 0 || rating > 5) errors.push("星级必须为 0～5");

    for (const field of ["established_date", "last_rated_at", "onboarding_date", "primary_qualification_expires_at"]) {
      if (dateValue(data[field]) === "invalid") {
        const label = COLUMN_BY_KEY.get(field)?.label ?? field;
        errors.push(`${label}格式不合法，应为 YYYY-MM-DD`);
      }
    }

    if (supplierCode) {
      if (existingCodes.has(supplierCode)) {
        duplicate = true;
        errors.push("供应商编号已存在");
      }
      const previousRow = seenCodes.get(supplierCode);
      if (previousRow) {
        duplicate = true;
        errors.push(`供应商编号与第 ${previousRow} 行重复`);
      } else {
        seenCodes.set(supplierCode, rowNumber);
      }
    }
    if (creditCode) {
      if (existingCredits.has(creditCode)) {
        duplicate = true;
        errors.push("信用代码已存在");
      }
      const previousRow = seenCredits.get(creditCode);
      if (previousRow) {
        duplicate = true;
        errors.push(`信用代码与第 ${previousRow} 行重复`);
      } else {
        seenCredits.set(creditCode, rowNumber);
      }
    }

    return { rowNumber, data, errors, duplicate, valid: errors.length === 0 };
  });

  return {
    total: validated.length,
    validCount: validated.filter((row) => row.valid).length,
    invalidCount: validated.filter((row) => !row.valid).length,
    duplicateCount: validated.filter((row) => row.duplicate).length,
    rows: validated,
    categories: categories.map((category) => ({ id: category.id.toString(), name: category.name }))
  };
}

export async function commitImport(
  rows: ImportRow[],
  actorId: bigint,
  requestSource?: string
) {
  const validation = await validateImportRows(rows);
  const validRows = validation.rows.filter((row) => row.valid);
  const categoryIds = new Map(validation.categories.map((category) => [category.name, BigInt(category.id)]));

  const created = await prisma.$transaction(
    async (tx) => {
      const ids: bigint[] = [];
      for (const row of validRows) {
        const data = row.data;
        const rating = Number(data.current_rating) || 0;
        const categoryId = categoryIds.get(text(data.primary_category_name))!;
        const supplier = await tx.supplier.create({
          data: {
            supplierCode: text(data.supplier_code),
            name: text(data.name),
            shortName: text(data.short_name) || null,
            creditCode: text(data.credit_code),
            province: text(data.province) || null,
            city: text(data.city) || null,
            address: text(data.address) || null,
            website: text(data.website) || null,
            companyType: text(data.company_type) || null,
            legalRepresentative: text(data.legal_representative) || null,
            registeredCapital: numberValue(data.registered_capital),
            establishedDate: dateValue(data.established_date) instanceof Date
              ? (dateValue(data.established_date) as Date)
              : null,
            businessScope: text(data.business_scope) || null,
            status: text(data.status) || "active",
            statusReason: text(data.status_reason) || null,
            riskLevel: text(data.risk_level) || "low",
            currentRating: rating,
            lastRatedAt: dateValue(data.last_rated_at) instanceof Date
              ? (dateValue(data.last_rated_at) as Date)
              : null,
            ownerName: text(data.owner_name) || null,
            source: text(data.source) || "Excel 导入",
            onboardingDate: dateValue(data.onboarding_date) instanceof Date
              ? (dateValue(data.onboarding_date) as Date)
              : null,
            notes: text(data.notes) || null,
            createdBy: actorId,
            updatedBy: actorId,
            categoryRels: { create: { categoryId, isPrimary: true } },
            ...(text(data.primary_contact_name)
              ? {
                  contacts: {
                    create: {
                      name: text(data.primary_contact_name),
                      title: text(data.primary_contact_title) || null,
                      phone: text(data.primary_contact_phone) || null,
                      email: text(data.primary_contact_email) || null,
                      isPrimary: true
                    }
                  }
                }
              : {}),
            ...(text(data.address)
              ? {
                  addresses: {
                    create: {
                      province: text(data.province) || null,
                      city: text(data.city) || null,
                      detail: text(data.address),
                      isDefault: true
                    }
                  }
                }
              : {}),
            ...(text(data.primary_qualification_name)
              ? {
                  qualifications: {
                    create: {
                      name: text(data.primary_qualification_name),
                      certificateNo: text(data.primary_qualification_no) || null,
                      expiresAt: dateValue(data.primary_qualification_expires_at) instanceof Date
                        ? (dateValue(data.primary_qualification_expires_at) as Date)
                        : null
                    }
                  }
                }
              : {})
          }
        });
        if (rating > 0) {
          await tx.supplierRating.create({
            data: {
              supplierId: supplier.id,
              rating,
              comment: "历史数据导入",
              ratedBy: actorId,
              ratedAt: dateValue(data.last_rated_at) instanceof Date
                ? (dateValue(data.last_rated_at) as Date)
                : new Date()
            }
          });
        }
        ids.push(supplier.id);
      }
      await writeAudit(tx, {
        actorId,
        action: "suppliers_imported",
        entityType: "supplier",
        changes: {
          total: validation.total,
          imported: validRows.length,
          skipped: validation.invalidCount
        },
        requestSource
      });
      return ids;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 60_000 }
  );

  return { ...validation, importedCount: created.length };
}

export function createImportTemplate() {
  const worksheet = XLSX.utils.aoa_to_sheet([COLUMNS.map((column) => column.label)]);
  worksheet["!cols"] = COLUMNS.map((column) => ({ wch: Math.max(14, column.label.length * 2 + 2) }));
  const guide = XLSX.utils.aoa_to_sheet([
    ["列名", "是否必填", "填写说明", "示例"],
    ...COLUMNS.map((column) => [
      column.label,
      column.required ? "必填" : "选填",
      column.description,
      column.example
    ])
  ]);
  guide["!cols"] = [{ wch: 26 }, { wch: 10 }, { wch: 70 }, { wch: 26 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "供应商导入模板");
  XLSX.utils.book_append_sheet(workbook, guide, "字段说明");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
