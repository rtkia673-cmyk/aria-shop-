import { prisma } from "@/lib/prisma";
import Hero from "@/components/home/Hero";
import CategoryGrid from "@/components/home/CategoryGrid";
import ProductSection from "@/components/home/ProductSection";

export default async function HomePage() {
  const [categories, latest, bestselling, discounted, counts] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { category: { select: { name: true } } },
    }),
    prisma.product.findMany({
      orderBy: { soldCount: "desc" },
      take: 8,
      where: { soldCount: { gt: 0 } },
      include: { category: { select: { name: true } } },
    }),
    prisma.product.findMany({
      where: { discountPrice: { not: null } },
      orderBy: { updatedAt: "desc" },
      take: 8,
      include: { category: { select: { name: true } } },
    }),
    prisma.product.groupBy({ by: ["categoryId"], _count: { _all: true } }),
  ]);

  const productCounts = Object.fromEntries(
    counts.map((row) => [row.categoryId, row._count._all])
  );

  const toCard = (products: typeof latest) =>
    products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      image: p.image,
      price: p.price,
      discountPrice: p.discountPrice,
      stock: p.stock,
      categoryName: p.category?.name,
    }));

  return (
    <div className="container py-6">
      <Hero />

      <CategoryGrid categories={categories} productCounts={productCounts} />

      <ProductSection
        title="جدیدترین محصولات"
        href="/products?sort=newest"
        products={toCard(latest)}
      />

      <ProductSection
        title="تخفیف‌دارهای ویژه"
        href="/products?discount=1"
        products={toCard(discounted)}
        accent
      />

      <ProductSection
        title="پرفروش‌ترین محصولات"
        href="/products?sort=bestselling"
        products={toCard(bestselling)}
      />
    </div>
  );
}
