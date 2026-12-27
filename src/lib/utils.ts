import { clsx, type ClassValue } from "clsx";

/** ترکیب کلاس‌های Tailwind */
export function cn(...inputs: ClassValue[]): string {
  return clsx(...inputs);
}

/** تبدیل متن به slug (حروف فارسی و لاتین حفظ می‌شوند) */
export function slugify(text: string): string {
  const slug = text
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `item-${Math.random().toString(36).slice(2, 8)}`;
}

/** تولید نام یکتا برای اسلاگ تکراری */
export function ensureUniqueSlug(base: string, taken: string[]): string {
  if (!taken.includes(base)) return base;
  let counter = 2;
  while (taken.includes(`${base}-${counter}`)) counter++;
  return `${base}-${counter}`;
}
