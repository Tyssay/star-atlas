import * as XLSX from "xlsx";
import { writeAudit } from "@/modules/audit";
import { exportSupplierRows } from "@/modules/supplier";
import { qualificationStatus } from "@/shared/lib/domain";
import { getReferenceDate } from "@/shared/lib/env";
import { qualificationStatusLabels } from "@/shared/lib/format";
import type { SupplierQuery } from "@/modules/supplier/schemas/supplier";
import { prisma } from "@/shared/lib/db";

const EXPORT_HEADERS = [
  "供应商编号",
  "供应商名称",
  "简称",
  "统一社会信用代码",
  "主营分类",
  "省",
  "市",
  "负责人",
  "合作状态",
  "风险等级",
  "五星评级",
  "准入日期",
  "主要联系人",
  "联系电话",
  "主要资质",
  "资质到期状态",
  "最近更新时间"
];

export async function buildSupplierExport(
  query: SupplierQuery,
  actorId: bigint,
  requestSource?: string
) {
  const suppliers = await exportSupplierRows(query);
  const referenceDate = getReferenceDate();
  const rows = suppliers.map((supplier) => {
    const primaryCategory = supplier.categoryRels.find((relation) => relation.isPrimary)?.category.name ?? "";
    const qualification = supplier.qualifications[0];
    return [
      supplier.supplierCode,
      supplier.name,
      supplier.shortName ?? "",
      supplier.creditCode ?? "",
      primaryCategory,
      supplier.province ?? "",
      supplier.city ?? "",
      supplier.ownerName ?? "",
      supplier.status,
      supplier.riskLevel,
      supplier.currentRating,
      supplier.onboardingDate?.toISOString().slice(0, 10) ?? "",
      supplier.contacts[0]?.name ?? "",
      supplier.contacts[0]?.phone ?? "",
      qualification?.name ?? "",
      qualification
        ? qualificationStatusLabels[qualificationStatus(qualification.expiresAt, referenceDate)]
        : "暂无资质",
      supplier.updatedAt.toISOString()
    ];
  });
  const worksheet = XLSX.utils.aoa_to_sheet([EXPORT_HEADERS, ...rows]);
  worksheet["!cols"] = EXPORT_HEADERS.map((header) => ({ wch: Math.max(14, header.length * 2) }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "供应商名录");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

  await writeAudit(prisma, {
    actorId,
    action: "suppliers_exported",
    entityType: "supplier",
    changes: { filters: query, exported: rows.length },
    requestSource
  });
  return { buffer, count: rows.length };
}
