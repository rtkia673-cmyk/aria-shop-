"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { calculateTotals, getEffectivePrice } from "@/lib/cart";
import { checkoutSchema } from "@/lib/validators/order";
import { firstIssueMessage } from "@/lib/validators/helpers";
import { getPaymentGateway } from "@/lib/payment";
import type { CheckoutFormState } from "@/types";

/**
 * ثبت سفارش:
 * ۱) اعتبارسنجی اطلاعات گیرنده و آدرس
 * ۲) بررسی موجودی همه محصولات سمت سرور
 * ۳) تراکنش دیتابیس: ایجاد سفارش + اقلام (اسنپ‌شات قیمت)، کاهش موجودی، افزایش فروش، خالی شدن سبد
 * ۴) هدایت به درگاه پرداخت
 */
export async function createOrderAction(
  _prevState: CheckoutFormState,
  formData: FormData
): Promise<CheckoutFormState> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "برای ثبت سفارش باید وارد حساب خود شوید" };
  }

  const parsed = checkoutSchema.safeParse({
    recipientName: formData.get("recipientName"),
    phone: formData.get("phone"),
    province: formData.get("province"),
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
    address: formData.get("address"),
    note: formData.get("note") || undefined,
    saveAddress: formData.get("saveAddress") === "on",
  });

  if (!parsed.success) {
    return { error: firstIssueMessage(parsed.error) };
  }
  const input = parsed.data;

  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: { items: { include: { product: true } } },
  });

  if (!cart || cart.items.length === 0) {
    return { error: "سبد خرید شما خالی است" };
  }

  // بررسی موجودی همه اقلام پیش از ثبت سفارش
  for (const item of cart.items) {
    if (item.product.stock < item.quantity) {
      return {
        error: `موجودی «${item.product.title}» کافی نیست (موجودی فعلی: ${item.product.stock})`,
      };
    }
  }

  const totals = calculateTotals(cart.items);

  const orderId = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        userId: user.id,
        status: "PENDING_PAYMENT",
        recipientName: input.recipientName,
        phone: input.phone,
        province: input.province,
        city: input.city,
        postalCode: input.postalCode,
        address: input.address,
        note: input.note || null,
        subtotal: totals.subtotal,
        discount: totals.discount,
        shippingCost: totals.shippingCost,
        total: totals.total,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            title: item.product.title,
            image: item.product.image,
            price: getEffectivePrice(item.product),
            quantity: item.quantity,
          })),
        },
      },
      select: { id: true },
    });

    // کاهش موجودی و افزایش تعداد فروش
    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: { decrement: item.quantity },
          soldCount: { increment: item.quantity },
        },
      });
    }

    // خالی شدن سبد خرید
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    // ذخیره آدرس جدید در صورت درخواست کاربر
    if (input.saveAddress) {
      await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
      await tx.address.create({
        data: {
          userId: user.id,
          title: "آدرس من",
          recipientName: input.recipientName,
          phone: input.phone,
          province: input.province,
          city: input.city,
          postalCode: input.postalCode,
          line: input.address,
          isDefault: true,
        },
      });
    }

    return order.id;
  });

  revalidatePath("/cart");
  revalidatePath("/orders");
  revalidatePath("/admin/orders");
  revalidatePath("/admin");

  // هدایت به درگاه پرداخت (درگاه واقعی اینجا redirectUrl را از gateway می‌گیرد)
  const gateway = getPaymentGateway();
  const payment = await gateway.createPayment({ id: orderId, total: totals.total }, `/orders/${orderId}`);
  redirect(payment.redirectUrl);
}

/**
 * پرداخت آزمایشی سفارش — فقط مالک سفارش و فقط در وضعیت «در انتظار پرداخت»
 */
export async function payMockOrderAction(orderId: string): Promise<{ success: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "برای پرداخت باید وارد شوید" };
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== user.id) {
    return { success: false, error: "سفارش یافت نشد" };
  }
  if (order.status !== "PENDING_PAYMENT") {
    return { success: false, error: "این سفارش قبلاً پردازش شده است" };
  }

  const gateway = getPaymentGateway();
  const result = await gateway.verifyPayment(
    { id: order.id, total: order.total },
    `PENDING-${order.id}`
  );

  if (!result.success) {
    return { success: false, error: "پرداخت ناموفق بود. لطفاً دوباره تلاش کنید." };
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { status: "PROCESSING", paidAt: new Date(), paymentRef: result.refId },
  });

  revalidatePath(`/orders/${order.id}`);
  revalidatePath("/orders");
  revalidatePath("/admin/orders");
  revalidatePath("/admin");

  redirect(`/orders/${order.id}?payment=success`);
}

/** انصراف از پرداخت — سفارش در وضعیت «در انتظار پرداخت» باقی می‌ماند */
export async function cancelMockPaymentAction(orderId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== user.id) {
    redirect("/orders");
  }
  redirect(`/orders/${order.id}?payment=cancelled`);
}

/** پرداخت مجدد سفارش از صفحه سفارش‌ها */
export async function retryPaymentAction(orderId: string): Promise<void> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== user.id || order.status !== "PENDING_PAYMENT") {
    redirect("/orders");
  }
  redirect(`/payment/${order.id}`);
}
