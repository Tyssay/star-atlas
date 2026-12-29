import { z } from "zod";

const optionalParent = z.union([z.coerce.number().int().positive(), z.null()]).optional();

export const createCategorySchema = z.object({
  code: z.string().trim().min(2, "分类编码至少 2 个字符").max(30),
  name: z.string().trim().min(1, "请输入分类名称").max(100),
  parentId: optionalParent,
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true)
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  id: z.coerce.number().int().positive()
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
