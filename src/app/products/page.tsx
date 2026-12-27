import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PER_PAGE } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import ProductCard from "@/components/product/ProductCard";
import ProductFilters from "@/components/product/ProductFilters";
import SortSelect from "@/components/product/SortSelect";
import Pagination from "@/components/ui/Pagination";
import EmptyState from "@/components/ui/EmptyState";
import { PackageSearch } from "lucide-react";

export const metadata = { title: "همه محصولات" };

type SearchParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const categorySlug = one(sp.category);
  const sort = one(sp.sort) || "newest";
  const min = Number(one(sp.min));
  const max = Number(one(sp.max));
  const discount = one(sp.discount) === "1";
  const inStock = one(sp.inStock) === "1";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const selectedCategory = categorySlug
    ? await prisma.category.findUnique({ where: { slug: categorySlug } })
    : null;

  const where: Prisma.ProductWhereInput = {
    ...(q
      ? { OR: [{ title: { contains: q } }, { description: { contains: q } }] }
      : {}),
    ...(selectedCategory ? { categoryId: selectedCategory.id } : {}),
    ...(discount ? { discountPrice: { not: null } } : {}),
    ...(inStock ? { stock: { gt: 0 } } : {}),
    ...(min > 0 || max > 0
      ? {
          price: {
            ...(min > 0 ? { gte: min } : {}),
            ...(max > 0 ? { lte: max } : {}),
          },
        }
      : {}),
  };

  let orderBy: Prisma.ProductOrderByWithRelationInput;
  switch (sort) {
    case "price-asc":
      orderBy = { price: "asc" };
      break;
    case "price-desc":
      orderBy = { price: "desc" };
      break;
    case "bestselling":
      orderBy = { soldCount: "desc" };
      break;
    default:
      orderBy = { createdAt: "desc" };
  }

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy,
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const activeCategory = categories.find((c) => c.slug === categorySlug);

  const plainSearchParams: Record<string, string | undefined> = {
    q: q || undefined,
    category: categorySlug || undefined,
    sort: sort !== "newest" ? sort : undefined,
    min: min > 0 ? one(sp.min) : undefined,
    max: max > 0 ? one(sp.max) : undefined,
    discount: discount ? "1" : undefined,
    inStock: inStock ? "1" : undefined,
  };

  return (
    <div className="container py-8">
      {/* breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-slate-400">
        <Link href="/" className="transition hover:text-primary-700">خانه</Link>
        <span>/</span>
        <Link href="/products" className="transition hover:text-primary-700">محصولات</Link>
        {activeCategory && (
          <>
            <span>/</span>
            <span className="font-medium text-slate-600">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* فیلترها */}
        <aside className="w-full flex-none lg:w-64">
          <ProductFilters
            categories={categories}
            current={{
              q,
              category: categorySlug,
              min: min > 0 ? one(sp.min) : "",
              max: max > 0 ? one(sp.max) : "",
              discount,
              inStock,
            }}
          />
        </aside>

        {/* نتایج */}
        <div className="min-w-0 flex-1">
          <div className="card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div>
              <h1 className="text-lg font-extrabold text-slate-800">
                {q
                  ? `نتایج جستجو برای «${q}»`
                  : activeCategory
                    ? activeCategory.name
                    : discount
                      ? "محصولات تخفیف‌دار"
                      : "همه محصولات"}
              </h1>
              <p className="mt-1 text-xs text-slate-400">
                {formatNumber(total)} محصول یافت شد
              </p>
            </div>
            <SortSelect current={sort} />
          </div>

          {products.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                icon={PackageSearch}
                title="محصولی یافت نشد"
                description="با تغییر فیلترها یا عبارت جستجو دوباره تلاش کنید."
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    title: product.title,
                    slug: product.slug,
                    image: product.image,
                    price: product.price,
                    discountPrice: product.discountPrice,
                    stock: product.stock,
                    categoryName: product.category?.name,
                  }}
                />
              ))}
            </div>
          )}

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            searchParams={plainSearchParams}
          />
        </div>
      </div>
    </div>
  );
}
