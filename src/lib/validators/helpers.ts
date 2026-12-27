import type { ZodError } from "zod";

/** اولین پیام خطای اعتبارسنجی (برای نمایش تک‌خطی به کاربر) */
export function firstIssueMessage(error: ZodError): string {
  return error.issues[0]?.message ?? "اطلاعات وارد‌شده معتبر نیست";
}

/** تبدیل خطاهای Zod به دیکشنری per-field برای نمایش زیر هر فیلد */
export function fieldErrors(error: ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !result[key]) {
      result[key] = issue.message;
    }
  }
  return result;
}

/** خواندن یک مقدار رشته‌ای از FormData */
export function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}
