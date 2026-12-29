import { z } from "zod";

const optionalText = (max: number) => z.union([z.string().trim().max(max), z.null()]).optional();

export const createContactSchema = z.object({
  name: z.string().trim().min(1, "请输入联系人姓名").max(50),
  title: optionalText(50),
  department: optionalText(50),
  phone: optionalText(30),
  email: z.union([z.string().trim().email("邮箱格式不正确").max(100), z.literal(""), z.null()]).optional(),
  wechat: optionalText(100),
  isPrimary: z.boolean().default(false),
  isActive: z.boolean().default(true),
  notes: optionalText(500)
});

export const updateContactSchema = createContactSchema.partial();
