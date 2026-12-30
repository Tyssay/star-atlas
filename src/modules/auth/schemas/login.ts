import { z } from "zod";

export const loginCredentialsSchema = z.object({
  username: z.string().trim().min(1, "请输入用户名").max(50, "用户名不能超过 50 个字符"),
  password: z.string().min(1, "请输入密码").max(200, "密码不能超过 200 个字符")
});

export const loginErrorResponseSchema = z.object({
  success: z.literal(false).optional(),
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    fields: z.record(z.string()).optional()
  })
});
