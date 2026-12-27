import { z } from "zod";

/**
 * اعتبارسنجی داده‌های محصول
 * قیمت‌ها به تومان و به‌صورت عدد صحیح ذخیره می‌شوند.
 * discountPrice خالی ("" یا null) یعنی بدون تخفیف.
 */
export const productSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, "عنوان باید حداقل ۳ حرف باشد")
      .max(150, "عنوان حداکثر ۱۵۰ حرف است"),
    slug: z
      .string()
      .trim()
      .regex(
        /^[a-z0-9\u0600-\u06FF]+(?:-[a-z0-9\u0600-\u06FF]+)*$/,
        "اسلاگ فقط می‌تواند شامل حرف، عدد و خط تیره باشد (مثال: samsung-galaxy-s24)"
      )
      .or(z.literal("")),
    description: z
      .string()
      .trim()
      .min(10, "توضیحات باید حداقل ۱۰ حرف باشد")
      .max(5000, "توضیحات حداکثر ۵۰۰۰ حرف است"),
    price: z.coerce
      .number({ invalid_type_error: "قیمت باید عدد باشد" })
      .int("قیمت باید عدد صحیح باشد")
      .positive("قیمت باید بیشتر از صفر باشد")
      .max(99_999_999_999, "قیمت نامعتبر است"),
    discountPrice: z.coerce
      .number()
      .int("قیمت با تخفیف باید عدد صحیح باشد")
      .nonnegative("قیمت با تخفیف نمی‌تواند منفی باشد")
      .max(99_999_999_999)
      .optional(),
    stock: z.coerce
      .number()
      .int("موجودی باید عدد صحیح باشد")
      .min(0, "موجودی نمی‌تواند منفی باشد")
      .max(1_000_000, "موجودی نامعتبر است"),
    categoryId: z.string().min(1, "دسته‌بندی را انتخاب کنید"),
    image: z.string().trim().min(1, "تصویر محصول الزامی است"),
    isFeatured: z.boolean().optional().default(false),
  })
  .refine(
    (data) => data.discountPrice === undefined || data.discountPrice < data.price,
    { message: "قیمت با تخفیف باید کمتر از قیمت اصلی باشد", path: ["discountPrice"] }
  );

export type ProductInput = z.infer<typeof productSchema>;

/** اعتبارسنجی دسته‌بندی */
export const categorySchema = z.object({
  name: z.string().trim().min(2, "نام دسته باید حداقل ۲ حرف باشد").max(80, "نام دسته حداکثر ۸۰ حرف است"),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9\u0600-\u06FF]+(?:-[a-z0-9\u0600-\u06FF]+)*$/,
      "اسلاگ فقط می‌تواند شامل حرف، عدد و خط تیره باشد"
    )
    .or(z.literal("")),
  description: z.string().trim().max(300, "توضیحات حداکثر ۳۰۰ حرف است").optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;
