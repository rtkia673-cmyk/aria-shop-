"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { orderStatusSchema } from "@/lib/validators/order";
import type { OrderStatus } from "@prisma/client";

/**
 * تغییر وضعیت سفارش (فقط مدیر)
 * سفارش‌های «تحویل شده» و «لغو شده» وضعیت نهایی دارند.
 * در صورت لغو یک سفارش پرداخت‌شده، موجودی محصولات برگردانده می‌شود.
 */
export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  const parsed = orderStatusSchema.safeParse({ status });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }
  const newStatus = parsed.data.status;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) {
    return { success: false, error: "سفارش یافت نشد" };
  }
  if (order.status === "DELIVERED" || order.status === "CANCELLED") {
    return { success: false, error: "وضعیت سفارش‌های تحویل‌شده یا لغوشده قابل تغییر نیست" };
  }
  if (order.status === newStatus) {
    return { success: false, error: "وضعیت انتخاب‌شده با وضعیت فعلی یکسان است" };
  }

  await prisma.$transaction(async (tx) => {
    // لغو سفارش پرداخت‌شده → برگرداندن موجودی
    if (newStatus === "CANCELLED" && order.paidAt) {
      for (const item of order.items) {
        if (item.productId) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { increment: item.quantity },
              soldCount: { decrement: item.quantity },
            },
          });
        }
      }
    }

    await tx.order.update({ where: { id: orderId }, data: { status: newStatus } });
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/products");
  revalidatePath("/");

  return { success: true };
}
