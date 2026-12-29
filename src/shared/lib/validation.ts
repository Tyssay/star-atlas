import { ZodError, type ZodTypeAny } from "zod";
import { ValidationError } from "@/shared/lib/errors";

export function parseInput<T extends ZodTypeAny>(schema: T, input: unknown): ReturnType<T["parse"]> {
  try {
    return schema.parse(input);
  } catch (error) {
    if (error instanceof ZodError) {
      const fields: Record<string, string> = {};
      for (const issue of error.issues) {
        const key = issue.path.join(".") || "form";
        if (!fields[key]) {
          fields[key] = issue.message;
        }
      }
      throw new ValidationError(fields);
    }
    throw error;
  }
}

export function optionalDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function optionalBigInt(value: unknown): bigint | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  try {
    return BigInt(String(value));
  } catch {
    return null;
  }
}
