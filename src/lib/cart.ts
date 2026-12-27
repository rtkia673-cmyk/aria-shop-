import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "./constants";

/** قیمت مؤثر محصول (با احتساب تخفیف در صورت وجود) */
export function getEffectivePrice(product: { price: number; discountPrice: number | null }): number {
  if (product.discountPrice !== null && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
}

export type CalculableItem = {
  product: { price: number; discountPrice: number | null };
  quantity: number;
};

export type CartTotals = {
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
};

/**
 * محاسبه مبالغ سبد — همیشه سمت سرور انجام می‌شود تا مشکل دستکاری قیمت پیش نیاید.
 */
export function calculateTotals(items: CalculableItem[]): CartTotals {
  let subtotal = 0;
  let discount = 0;

  for (const item of items) {
    const unitPrice = item.product.price;
    const unitEffective = getEffectivePrice(item.product);
    subtotal += unitPrice * item.quantity;
    discount += (unitPrice - unitEffective) * item.quantity;
  }

  const payable = subtotal - discount;
  const shippingCost =
    payable === 0 || payable >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;

  return {
    subtotal,
    discount,
    shippingCost,
    total: payable + shippingCost,
  };
}

/** دریافت سبد کاربر یا ساخت آن در صورت نبود */
export async function getOrCreateCart(userId: string) {
  const existing = await prisma.cart.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.cart.create({ data: { userId } });
}

export type CartDetails = {
  items: (Prisma.CartItemGetPayload<{
    include: { product: { include: { category: true } } };
  }>)[];
  totals: CartTotals;
  itemCount: number;
};

/** سبد خرید کامل کاربر همراه با اقلام و مبالغ محاسبه‌شده */
export async function getCartDetails(userId: string): Promise<CartDetails> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { product: { include: { category: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  const items = cart?.items ?? [];
  return {
    items,
    totals: calculateTotals(items),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

/** تعداد اقلام سبد برای نشان Badge هدر */
export async function getCartItemCount(userId: string): Promise<number> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    select: { items: { select: { quantity: true } } },
  });
  return cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
}
