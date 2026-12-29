import { z } from "zod";

export const uploadUrlSchema = z.object({
  supplierId: z.coerce.number().int().positive(),
  qualificationId: z.coerce.number().int().positive().nullable().optional(),
  filename: z.string().trim().min(1).max(255),
  mimeType: z.string().trim().min(1).max(100),
  sizeBytes: z.coerce.number().int().min(0).max(20 * 1024 * 1024),
  fileType: z.string().trim().min(1).max(50).default("other")
});

export const createFileSchema = uploadUrlSchema.extend({
  storageKey: z.string().trim().min(10).max(500),
  sha256: z.string().regex(/^[a-f0-9]{64}$/i).nullable().optional()
});
