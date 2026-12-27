/** قالب‌بندی قیمت به تومان با رقم‌های فارسی */
export function formatPrice(value: number): string {
  return `${value.toLocaleString("fa-IR")} تومان`;
}

/** قالب‌بندی عدد با جداکننده هزارگان فارسی */
export function formatNumber(value: number): string {
  return value.toLocaleString("fa-IR");
}

/** تاریخ شمسی */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

/** تاریخ و ساعت شمسی */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** درصد تخفیف (در صورت وجود قیمت با تخفیف معتبر) */
export function getDiscountPercent(
  price: number,
  discountPrice: number | null | undefined
): number | null {
  if (!discountPrice || discountPrice >= price || price <= 0) return null;
  return Math.round(((price - discountPrice) / price) * 100);
}

/** کد کوتاه قابل نمایش برای شناسه سفارش */
export function shortOrderCode(id: string): string {
  return id.slice(-8).toUpperCase();
}
