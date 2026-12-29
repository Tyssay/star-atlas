export const VALID_RATINGS = [1, 2, 3, 4, 5] as const;
export const SUPPLIER_STATUSES = ["active", "suspended", "inactive", "blacklisted"] as const;
export const RISK_LEVELS = ["low", "medium", "high"] as const;
export const ADDRESS_TYPES = ["registered", "office", "factory", "warehouse"] as const;
export const QUALIFICATION_TYPES = ["primary", "secondary", "other"] as const;
export const VERIFICATION_STATUSES = ["pending", "verified", "rejected"] as const;

export type QualificationStatus = "long_term" | "valid" | "expiring_90" | "expiring_30" | "expired";

function dayNumber(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function qualificationStatus(
  expiresAt: Date | string | null | undefined,
  referenceDate: Date = new Date()
): QualificationStatus {
  if (!expiresAt) return "long_term";
  const expiry = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  const remaining = Math.floor((dayNumber(expiry) - dayNumber(referenceDate)) / 86_400_000);
  if (remaining < 0) return "expired";
  if (remaining <= 30) return "expiring_30";
  if (remaining <= 90) return "expiring_90";
  return "valid";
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
