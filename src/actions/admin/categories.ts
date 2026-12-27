"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { categorySchema } from "@/lib/validators/product";
import { fieldErrors, firstIssueMessage } from "@/lib/validators/helpers";
import { slugify, ensureUniqueSlug } from "@/lib/utils";
import type { CategoryFormState } from "@/types";

async function buildUniqueCategorySlug(desired: string, name: string, excludeId?: string): Promise<string> {
  const base = desired ? slugify(desired) : slugify(name);
  const taken = (
    await prisma.category.findMany({
      where: { slug: { startsWith: base }, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { slug: true },
    })
  ).map((c) => c.slug);
  return ensureUniqueSlug(base, taken);
}

function revalidateCategories(): void {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/categories");
}

/** افزودن دسته‌بندی (فقط مدیر) */
export async function createCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { error: firstIssueMessage(parsed.error), fieldErrors: fieldErrors(parsed.error) };
  }

  const nameTaken = await prisma.category.findUnique({ where: { name: parsed.data.name } });
  if (nameTaken) {
    return { error: "دسته‌بندی با این نام قبلاً ثبت شده است", fieldErrors: { name: "این نام تکراری است" } };
  }

  const slug = await buildUniqueCategorySlug(parsed.data.slug, parsed.data.name);

  await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
    },
  });

  revalidateCategories();
  return { success: true };
}

/** ویرایش دسته‌بندی (فقط مدیر) */
export async function updateCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requireAdmin();

  const id = formData.get("id");
  if (typeof id !== "string" || !id) {
    return { error: "شناسه دسته‌بندی نامعتبر است" };
  }

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
  });
  if (!parsed.success) {
    return { error: firstIssueMessage(parsed.error), fieldErrors: fieldErrors(parsed.error) };
  }

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    return { error: "دسته‌بندی یافت نشد" };
  }

  const nameTaken = await prisma.category.findFirst({
    where: { name: parsed.data.name, id: { not: id } },
  });
  if (nameTaken) {
    return { error: "دسته‌بندی با این نام قبلاً ثبت شده است", fieldErrors: { name: "این نام تکراری است" } };
  }

  const slug = await buildUniqueCategorySlug(parsed.data.slug, parsed.data.name, id);

  await prisma.category.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
    },
  });

  revalidateCategories();
  return { success: true };
}

/** حذف دسته‌بندی (فقط مدیر) — در صورت وجود محصول مجاز نیست */
export async function deleteCategoryAction(
  categoryId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  const productsCount = await prisma.product.count({ where: { categoryId } });
  if (productsCount > 0) {
    return {
      success: false,
      error: `این دسته‌بندی ${productsCount} محصول دارد؛ ابتدا محصولات آن را حذف یا منتقل کنید`,
    };
  }

  const existing = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!existing) {
    return { success: false, error: "دسته‌بندی یافت نشد" };
  }

  await prisma.category.delete({ where: { id: categoryId } });

  revalidateCategories();
  return { success: true };
}
