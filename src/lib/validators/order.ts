import { z } from "zod";

/** اعتبارسنجی فرم تسویه حساب (اطلاعات گیرنده و آدرس ارسال) */
export const checkoutSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(3, "نام گیرنده باید حداقل ۳ حرف باشد")
    .max(80, "نام گیرنده حداکثر ۸۰ حرف است"),
  phone: z
    .string()
    .trim()
    .regex(/^09\d{9}$/, "شماره موبایل معتبر نیست (مثال: 09123456789)"),
  province: z.string().trim().min(2, "نام استان را وارد کنید").max(50),
  city: z.string().trim().min(2, "نام شهر را وارد کنید").max(60),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "کد پستی باید ۱۰ رقم باشد"),
  address: z
    .string()
    .trim()
    .min(10, "آدرس کامل را وارد کنید (حداقل ۱۰ حرف)")
    .max(500, "آدرس حداکثر ۵۰۰ حرف است"),
  note: z.string().trim().max(500, "توضیحات سفارش حداکثر ۵۰۰ حرف است").optional(),
  saveAddress: z.boolean().optional().default(false),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** تغییر وضعیت سفارش در پنل مدیریت */
export const orderStatusSchema = z.object({
  status: z.enum(["PENDING_PAYMENT", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"], {
    errorMap: () => ({ message: "وضعیت انتخاب‌شده معتبر نیست" }),
  }),
});
