import { z } from "zod";

export const createUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "用户名至少 3 个字符")
    .max(50)
    .regex(/^[a-zA-Z0-9._-]+$/, "用户名只能包含字母、数字、点、下划线和连字符"),
  displayName: z.string().trim().min(1, "请输入显示名称").max(50),
  role: z.enum(["admin", "user"]).default("user"),
  password: z.string().min(10, "密码至少 10 个字符").max(200)
});

export const updateUserSchema = z.object({
  displayName: z.string().trim().min(1).max(50).optional(),
  role: z.enum(["admin", "user"]).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  password: z.string().min(10, "密码至少 10 个字符").max(200).optional()
});
