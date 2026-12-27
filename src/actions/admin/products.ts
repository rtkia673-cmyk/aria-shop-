"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema } from "@/lib/validators/product";
import { fieldErrors } from "@/lib/validators/helpers";
import { slugify, ensureUniqueSlug } from "@/lib/utils";
import type { ProductFormState } from "@/types";

function readProductForm(formData: FormData) {
  const discountRaw = formData.get("discountPrice");
  return {
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    price: formData.get("price"),
    discountPrice: typeof discountRaw === "string" && discountRaw.trim() !== "" ? discountRaw : undefined,
    stock: formData.get("stock"),
    categoryId: formData.get("categoryId"),
    image: formData.get("image"),
    isFeatured: formData.get("isFeatured") === "on",
  };
}

async function buildUniqueSlug(desired: string, title: string, excludeId?: string): Promise<string> {
  const base = desired ? slugify(desired) : slugify(title);
  const where: Prisma.ProductWhereInput = excludeId
    ? { slug: { startsWith: base }, id: { not: excludeId } }
    : { slug: { startsWith: base } };
  const taken = (await prisma.product.findMany({ where, select: { slug: true } })).map((p) => p.slug);
  return ensureUniqueSlug(base, taken);
}

function revalidateShop(): void {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
}

/** افزودن محصول جدید (فقط مدیر) */
export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = productSchema.safeParse(readProductForm(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message, fieldErrors: fieldErrors(parsed.error) };
  }

  const categoryExists = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true },
  });
  if (!categoryExists) {
    return { error: "دسته‌بندی انتخاب‌شده معتبر نیست", fieldErrors: { categoryId: "دسته‌بندی نامعتبر" } };
  }

  const slug = await buildUniqueSlug(parsed.data.slug, parsed.data.title);

  await prisma.product.create({
    data: {
      title: parsed.data.title,
      slug,
      description: parsed.data.description,
      price: parsed.data.price,
      discountPrice: parsed.data.discountPrice ?? null,
      stock: parsed.data.stock,
      categoryId: parsed.data.categoryId,
      image: parsed.data.image,
      isFeatured: parsed.data.isFeatured,
    },
  });

  revalidateShop();
  redirect("/admin/products?created=1");
}

/** ویرایش محصول (فقط مدیر) */
export async function updateProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  await requireAdmin();

  const id = formData.get("id");
  if (typeof id !== "string" || !id) {
    return { error: "شناسه محصول نامعتبر است" };
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return { error: "محصول یافت نشد" };
  }

  const parsed = productSchema.safeParse(readProductForm(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message, fieldErrors: fieldErrors(parsed.error) };
  }

  const categoryExists = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
    select: { id: true },
  });
  if (!categoryExists) {
    return { error: "دسته‌بندی انتخاب‌شده معتبر نیست", fieldErrors: { categoryId: "دسته‌بندی نامعتبر" } };
  }

  const slug = await buildUniqueSlug(parsed.data.slug, parsed.data.title, id);

  await prisma.product.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug,
      description: parsed.data.description,
      price: parsed.data.price,
      discountPrice: parsed.data.discountPrice ?? null,
      stock: parsed.data.stock,
      categoryId: parsed.data.categoryId,
      image: parsed.data.image,
      isFeatured: parsed.data.isFeatured,
    },
  });

  revalidateShop();
  revalidatePath(`/products/${slug}`);
  redirect("/admin/products?updated=1");
}

/** حذف محصول (فقط مدیر) — اقلام سفارش‌های قبلی به‌صورت اسنپ‌شات باقی می‌مانند */
export async function deleteProductAction(productId: string): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  const existing = await prisma.product.findUnique({ where: { id: productId } });
  if (!existing) {
    return { success: false, error: "محصول یافت نشد" };
  }

  await prisma.product.delete({ where: { id: productId } });

  revalidateShop();
  return { success: true };
}
