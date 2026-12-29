import { z } from "zod";
import { QUALIFICATION_TYPES, VERIFICATION_STATUSES } from "@/shared/lib/domain";

const optionalText = (max: number) => z.union([z.string().trim().max(max), z.null()]).optional();

const qualificationBase = z.object({
  qualificationType: z.enum(QUALIFICATION_TYPES).default("primary"),
  name: z.string().trim().min(2, "请输入资质名称").max(200),
  certificateNo: optionalText(100),
  issuer: optionalText(200),
  issuedAt: optionalText(30),
  expiresAt: optionalText(30),
  scope: optionalText(300),
  verificationStatus: z.enum(VERIFICATION_STATUSES).default("pending"),
  notes: optionalText(2000)
});

export const createQualificationSchema = qualificationBase;
export const updateQualificationSchema = qualificationBase.partial();
