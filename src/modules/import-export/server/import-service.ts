import { Prisma } from "@prisma/client";
import * as XLSX from "xlsx";
import { writeAudit } from "@/modules/audit";
import { prisma } from "@/shared/lib/db";
import { RISK_LEVELS, SUPPLIER_STATUSES } from "@/shared/lib/domain";
import { ValidationError } from "@/shared/lib/errors";

const HEADERS = [
  "supplier_code",
  "name",
  "short_name",
  "credit_code",
  "primary_category_name",
  "province",
  "city",
  "address",
  "website",
  "company_type",
  "legal_representative",
  "registered_capital",
  "established_date",
  "business_scope",
  "status",
  "status_reason",
  "risk_level",
  "current_rating",
  "last_rated_at",
  "owner_name",
  "source",
  "onboarding_date",
  "primary_contact_name",
  "primary_contact_title",
  "primary_contact_phone",
  "primary_contact_email",
  "primary_qualification_name",
  "primary_qualification_no",
  "primary_qualification_expires_at",
  "notes"
] as const;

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
  return rows;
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
      if (dateValue(data[field]) === "invalid") errors.push(`${field} 日期格式不合法`);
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
  const worksheet = XLSX.utils.aoa_to_sheet([[...HEADERS]]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "供应商导入模板");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
