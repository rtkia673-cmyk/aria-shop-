import type { Prisma } from "@prisma/client";

/** نتیجه بازگشتی Server Actionهای تک‌مرحله‌ای (مثل افزودن به سبد) */
export type SimpleActionResult = {
  success: boolean;
  message?: string;
  error?: string;
  /** اگر کاربر وارد نشده باشد (کلاینت باید به صفحه ورود هدایتش کند) */
  requiresLogin?: boolean;
};

/** state فرم‌های احراز هویت */
export type AuthFormState = {
  error?: string;
};

/** state فرم محصول در پنل مدیریت */
export type ProductFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

/** state فرم دسته‌بندی */
export type CategoryFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

/** state فرم تسویه حساب */
export type CheckoutFormState = {
  error?: string;
};

/** نوع کامل سبد با اقلام */
export type CartWithItems = Prisma.CartGetPayload<{
  include: { items: { include: { product: true } } };
}>;
