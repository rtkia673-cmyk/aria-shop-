"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getOrCreateCart } from "@/lib/cart";
import { addToCartSchema, updateCartItemSchema } from "@/lib/validators/cart";
import type { SimpleActionResult } from "@/types";

/** افزودن محصول به سبد خرید — موجودی فقط سمت سرور بررسی می‌شود */
export async function addToCartAction(
  productId: string,
  quantity = 1
): Promise<SimpleActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, requiresLogin: true };
  }

  const parsed = addToCartSchema.safeParse({ productId, quantity });
  if (!parsed.success) {
    return { success: false, error: "درخواست نامعتبر است" };
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    select: { id: true, title: true, stock: true },
  });
  if (!product) {
    return { success: false, error: "محصول یافت نشد" };
  }
  if (product.stock < 1) {
    return { success: false, error: "این محصول موجود نیست" };
  }

  const cart = await getOrCreateCart(user.id);

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
  });

  const requestedQuantity = (existingItem?.quantity ?? 0) + parsed.data.quantity;
  const finalQuantity = Math.min(requestedQuantity, product.stock);

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: finalQuantity },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId: product.id, quantity: finalQuantity },
    });
  }

  revalidatePath("/cart");
  revalidatePath("/");

  if (requestedQuantity > product.stock) {
    return {
      success: true,
      message: `به دلیل محدودیت موجودی، ${finalQuantity} عدد به سبد اضافه شد`,
    };
  }
  return { success: true, message: "محصول به سبد خرید اضافه شد" };
}

/** تغییر تعداد یک قلم سبد (مالکیت بررسی می‌شود) */
export async function updateCartItemQuantityAction(
  itemId: string,
  quantity: number
): Promise<SimpleActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, requiresLogin: true };
  }

  const parsed = updateCartItemSchema.safeParse({ itemId, quantity });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "درخواست نامعتبر است" };
  }

  const item = await prisma.cartItem.findUnique({
    where: { id: parsed.data.itemId },
    include: { cart: true, product: { select: { stock: true } } },
  });

  if (!item || item.cart.userId !== user.id) {
    return { success: false, error: "این قلم در سبد شما یافت نشد" };
  }

  if (parsed.data.quantity > item.product.stock) {
    return { success: false, error: `فقط ${item.product.stock} عدد از این محصول موجود است` };
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { quantity: parsed.data.quantity },
  });

  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { success: true };
}

/** حذف یک قلم از سبد */
export async function removeCartItemAction(itemId: string): Promise<SimpleActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, requiresLogin: true };
  }

  const item = await prisma.cartItem.findUnique({
    where: { id: itemId },
    include: { cart: true },
  });

  if (!item || item.cart.userId !== user.id) {
    return { success: false, error: "این قلم در سبد شما یافت نشد" };
  }

  await prisma.cartItem.delete({ where: { id: item.id } });

  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { success: true };
}

/** خالی کردن کل سبد */
export async function clearCartAction(): Promise<SimpleActionResult> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, requiresLogin: true };
  }

  const cart = await prisma.cart.findUnique({ where: { userId: user.id } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }

  revalidatePath("/cart");
  revalidatePath("/checkout");
  return { success: true, message: "سبد خرید خالی شد" };
}
