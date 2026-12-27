import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * API جستجوی محصولات — برای پیشنهاد زنده هدر و استفاده‌های دیگر
 * GET /api/products?q=گوشی&limit=6
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const limitParam = Number(searchParams.get("limit")) || 8;
  const limit = Math.min(Math.max(1, limitParam), 20);

  const products = await prisma.product.findMany({
    where: q
      ? {
          OR: [{ title: { contains: q } }, { description: { contains: q } }],
        }
      : undefined,
    orderBy: { soldCount: "desc" },
    take: limit,
    select: {
      id: true,
      title: true,
      slug: true,
      image: true,
      price: true,
      discountPrice: true,
      stock: true,
      category: { select: { name: true } },
    },
  });

  return NextResponse.json({
    products: products.map((product) => ({
      id: product.id,
      title: product.title,
      slug: product.slug,
      image: product.image,
      price: product.price,
      discountPrice: product.discountPrice,
      stock: product.stock,
      categoryName: product.category?.name,
    })),
  });
}
