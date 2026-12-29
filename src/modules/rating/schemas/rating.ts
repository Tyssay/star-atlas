import { z } from "zod";

export const createRatingSchema = z.object({
  rating: z.coerce
    .number()
    .int("星级必须为整数")
    .min(1, "星级必须为 1～5")
    .max(5, "星级必须为 1～5"),
  comment: z.string().trim().min(1, "评级说明不能为空").max(2000, "评级说明不能超过 2000 字")
});

export type CreateRatingInput = z.infer<typeof createRatingSchema>;
