import type { OrderStatus } from "@prisma/client";

export const SITE_NAME = "آریا شاپ";
export const SITE_DESCRIPTION =
  "فروشگاه اینترنتی آریا شاپ — خرید آنلاین موبایل، لپ‌تاپ، هدفون و لوازم جانبی با بهترین قیمت";

/** هزینه ارسال ثابت (تومان) */
export const SHIPPING_COST = 49_000;

/** حداقل مبلغ سفارش برای ارسال رایگان (تومان) */
export const FREE_SHIPPING_THRESHOLD = 5_000_000;

/** تعداد محصول در هر صفحه لیست */
export const PER_PAGE = 12;

/** تعداد محصول در هر صفحه پنل مدیریت */
export const ADMIN_PER_PAGE = 10;

/** حداکثر حجم فایل تصویر آپلودی */
export const MAX_UPLOAD_SIZE = 2 * 1024 * 1024; // ۲ مگابایت

/** نوع‌های فایل تصویر مجاز برای آپلود */
export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "در انتظار پرداخت",
  PROCESSING: "در حال پردازش",
  SHIPPED: "ارسال شده",
  DELIVERED: "تحویل شده",
  CANCELLED: "لغو شده",
};

export const ORDER_STATUS_BADGE_CLASSES: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "bg-amber-100 text-amber-700",
  PROCESSING: "bg-sky-100 text-sky-700",
  SHIPPED: "bg-violet-100 text-violet-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-rose-100 text-rose-700",
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];
