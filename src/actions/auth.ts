"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { setSessionCookie, clearSessionCookie } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/lib/validators/auth";
import { firstIssueMessage } from "@/lib/validators/helpers";
import type { AuthFormState } from "@/types";

function safeCallbackUrl(value: FormDataEntryValue | null): string {
  if (typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }
  return "/";
}

/**
 * ثبت‌نام کاربر جدید
 * ایمیل تکراری پذیرفته نمی‌شود و رمز عبور به‌صورت Hash ذخیره می‌شود.
 */
export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: firstIssueMessage(parsed.error) };
  }

  const { firstName, lastName, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "این ایمیل قبلاً ثبت شده است. وارد شوید یا از ایمیل دیگری استفاده کنید." };
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { firstName, lastName, email, passwordHash },
  });

  // ورود خودکار پس از ثبت‌نام
  await setSessionCookie(user.id, user.role);
  redirect(safeCallbackUrl(formData.get("callbackUrl")));
}

/** ورود کاربر */
export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: firstIssueMessage(parsed.error) };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user) {
    return { error: "ایمیل یا رمز عبور اشتباه است" };
  }

  const isValid = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!isValid) {
    return { error: "ایمیل یا رمز عبور اشتباه است" };
  }

  await setSessionCookie(user.id, user.role);
  redirect(safeCallbackUrl(formData.get("callbackUrl")));
}

/** خروج از حساب کاربری */
export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/");
}
