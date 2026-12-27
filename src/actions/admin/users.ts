"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import type { Role } from "@prisma/client";

/** تغییر نقش کاربر (فقط مدیر) — مدیر نمی‌تواند نقش خودش را تغییر دهد */
export async function updateUserRoleAction(
  userId: string,
  role: Role
): Promise<{ success: boolean; error?: string }> {
  const admin = await requireAdmin();

  if (userId === admin.id) {
    return { success: false, error: "نمی‌توانید نقش خودتان را تغییر دهید" };
  }
  if (role !== "USER" && role !== "ADMIN") {
    return { success: false, error: "نقش نامعتبر است" };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return { success: false, error: "کاربر یافت نشد" };
  }

  await prisma.user.update({ where: { id: userId }, data: { role } });

  revalidatePath("/admin/users");
  return { success: true };
}

/** حذف کاربر (فقط مدیر) — مدیر نمی‌تواند خودش را حذف کند */
export async function deleteUserAction(userId: string): Promise<{ success: boolean; error?: string }> {
  const admin = await requireAdmin();

  if (userId === admin.id) {
    return { success: false, error: "نمی‌توانید حساب خودتان را حذف کنید" };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return { success: false, error: "کاربر یافت نشد" };
  }

  // سفارش‌ها، سبد و آدرس‌ها به‌صورت Cascade حذف می‌شوند
  await prisma.user.delete({ where: { id: userId } });

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  return { success: true };
}
