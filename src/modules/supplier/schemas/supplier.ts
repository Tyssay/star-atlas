import { z } from "zod";
import {
  RISK_LEVELS,
  SUPPLIER_QUALIFICATION_STATUSES,
  SUPPLIER_STATUSES
} from "@/shared/lib/domain";
import { isListPageSize } from "@/shared/lib/list-pagination";

const optionalText = (max: number) =>
  z.union([z.string().trim().max(max), z.null()]).optional();

const optionalId = z.union([z.string(), z.number(), z.null()]).optional();

const optionalQuery = <Schema extends z.ZodTypeAny>(schema: Schema) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    schema
  );

export const supplierQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().refine(isListPageSize).default(20),
  search: z.string().trim().max(100).default(""),
  status: optionalQuery(z.enum(SUPPLIER_STATUSES).optional()),
  rating: optionalQuery(
    z.union([z.coerce.number().int().min(0).max(5), z.literal("unrated")]).optional()
  ),
  risk: optionalQuery(z.enum(RISK_LEVELS).optional()),
  categoryId: optionalQuery(z.coerce.number().int().positive().optional()),
  province: z.string().trim().max(50).optional(),
  city: z.string().trim().max(50).optional(),
  owner: z.string().trim().max(50).optional(),
  qualificationStatus: optionalQuery(
    z.enum(SUPPLIER_QUALIFICATION_STATUSES).optional()
  ),
  sortBy: z.enum(["updated_at", "name", "current_rating", "onboarding_date"]).default("updated_at"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  view: z.enum(["table", "card"]).default("table")
});

export type SupplierQuery = z.infer<typeof supplierQuerySchema>;

const supplierBaseSchema = z.object({
  supplierCode: z.string().trim().min(3, "供应商编号至少 3 个字符").max(20).optional(),
  name: z.string().trim().min(2, "请输入供应商名称").max(200),
  shortName: optionalText(100),
  creditCode: optionalText(18),
  country: z.string().trim().max(50).default("中国"),
  province: optionalText(50),
  city: optionalText(50),
  address: optionalText(300),
  website: optionalText(300),
  companyType: optionalText(100),
  legalRepresentative: optionalText(50),
  registeredCapital: z.union([z.coerce.number().min(0), z.null()]).optional(),
  establishedDate: optionalText(30),
  businessScope: optionalText(5000),
  status: z.enum(SUPPLIER_STATUSES).default("active"),
  statusReason: optionalText(300),
  riskLevel: z.enum(RISK_LEVELS).default("low"),
  ownerName: optionalText(50),
  source: optionalText(50),
  onboardingDate: optionalText(30),
  notes: optionalText(5000),
  categoryIds: z.array(z.coerce.number().int().positive()).optional(),
  primaryCategoryId: optionalId
});

export const createSupplierSchema = supplierBaseSchema.superRefine((value, context) => {
  if (value.primaryCategoryId && value.categoryIds && !value.categoryIds.includes(Number(value.primaryCategoryId))) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["primaryCategoryId"],
      message: "主营分类必须包含在已选分类中"
    });
  }
});

export const updateSupplierSchema = supplierBaseSchema.partial().extend({
  version: z.coerce.number().int().positive().optional()
});

export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
