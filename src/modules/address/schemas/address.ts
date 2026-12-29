import { z } from "zod";
import { ADDRESS_TYPES } from "@/shared/lib/domain";

const optionalText = (max: number) => z.union([z.string().trim().max(max), z.null()]).optional();

export const createAddressSchema = z.object({
  addressType: z.enum(ADDRESS_TYPES).default("office"),
  country: z.string().trim().max(50).default("中国"),
  province: optionalText(50),
  city: optionalText(50),
  district: optionalText(50),
  detail: z.string().trim().min(2, "请输入详细地址").max(300),
  postalCode: optionalText(20),
  isDefault: z.boolean().default(false)
});

export const updateAddressSchema = createAddressSchema.partial();
