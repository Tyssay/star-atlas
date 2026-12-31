export const VALID_RATINGS = [1, 2, 3, 4, 5] as const;
export const SUPPLIER_STATUSES = ["active", "suspended", "inactive", "blacklisted"] as const;
export const RISK_LEVELS = ["low", "medium", "high"] as const;
export const ADDRESS_TYPES = ["registered", "office", "factory", "warehouse"] as const;
export const QUALIFICATION_TYPES = ["primary", "secondary", "other"] as const;
export const VERIFICATION_STATUSES = ["pending", "verified", "rejected"] as const;
export const SUPPLIER_QUALIFICATION_STATUSES = ["expired", "expiring", "normal", "none"] as const;

export type QualificationStatus = "long_term" | "valid" | "expiring_90" | "expiring_30" | "expired";
export type SupplierQualificationStatus = (typeof SUPPLIER_QUALIFICATION_STATUSES)[number];

export interface SupplierQualificationSummary {
  status: SupplierQualificationStatus;
  total: number;
  expiredCount: number;
  expiringCount: number;
  expiring30Count: number;
}

function dayNumber(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function toDate(value: Date | string) {
  return value instanceof Date ? value : new Date(value);
}

export function qualificationRemainingDays(
  expiresAt: Date | string | null | undefined,
  referenceDate: Date | string = new Date()
): number | null {
  if (!expiresAt) return null;
  const expiry = toDate(expiresAt);
  const reference = toDate(referenceDate);
  if (Number.isNaN(expiry.getTime()) || Number.isNaN(reference.getTime())) return null;
  return Math.floor((dayNumber(expiry) - dayNumber(reference)) / 86_400_000);
}

export function qualificationStatus(
  expiresAt: Date | string | null | undefined,
  referenceDate: Date | string = new Date()
): QualificationStatus {
  const remaining = qualificationRemainingDays(expiresAt, referenceDate);
  if (remaining === null) return "long_term";
  if (remaining < 0) return "expired";
  if (remaining <= 30) return "expiring_30";
  if (remaining <= 90) return "expiring_90";
  return "valid";
}

export function summarizeSupplierQualifications(
  qualifications: Array<{ expiresAt: Date | string | null }>,
  referenceDate: Date | string = new Date()
): SupplierQualificationSummary {
  const reference = toDate(referenceDate);
  const summary: SupplierQualificationSummary = {
    status: "none",
    total: qualifications.length,
    expiredCount: 0,
    expiringCount: 0,
    expiring30Count: 0
  };
  for (const qualification of qualifications) {
    const status = qualificationStatus(qualification.expiresAt, reference);
    if (status === "expired") {
      summary.expiredCount += 1;
    } else if (status === "expiring_30") {
      summary.expiringCount += 1;
      summary.expiring30Count += 1;
    } else if (status === "expiring_90") {
      summary.expiringCount += 1;
    }
  }
  if (summary.total === 0) summary.status = "none";
  else if (summary.expiredCount > 0) summary.status = "expired";
  else if (summary.expiringCount > 0) summary.status = "expiring";
  else summary.status = "normal";
  return summary;
}

export function isQualificationStatus(value: unknown): value is QualificationStatus {
  return ["long_term", "valid", "expiring_90", "expiring_30", "expired"].includes(String(value));
}

export function isValidRating(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 1 && Number(value) <= 5;
}

export function generateSupplierCode(sequence: number) {
  return `SUP-${String(sequence).padStart(6, "0")}`;
}

export function canWrite(role: string | null | undefined) {
  return role === "admin";
}

export function starText(rating: number) {
  if (!rating) return { symbols: "☆☆☆☆☆", label: "未评级" };
  return {
    symbols: `${"★".repeat(rating)}${"☆".repeat(5 - rating)}`,
    label: `${rating} 星`
  };
}

export function describeChanges(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  fields: string[]
) {
  const changes: Record<string, { before: unknown; after: unknown }> = {};
  for (const field of fields) {
    const oldValue = before[field] ?? null;
    const newValue = after[field] ?? null;
    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      changes[field] = { before: oldValue, after: newValue };
    }
  }
  return changes;
}
