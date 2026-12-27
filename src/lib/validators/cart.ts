import { z } from "zod";

/** افزودن محصول به سبد */
export const addToCartSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

/** تغییر تعداد یک قلم در سبد */
export const updateCartItemSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.coerce.number().int().min(1, "حداقل تعداد ۱ است").max(99),
});
