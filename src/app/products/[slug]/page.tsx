import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatNumber, formatPrice, getDiscountPercent } from "@/lib/format";
import ProductCard from "@/components/product/ProductCard";
import QuantityAddToCart from "@/components/product/QuantityAddToCart";

type PageProps = { params: Promise<{ slug: string }> };

/** متادیتای اختصاصی هر محصول (SEO) */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { title: true, description: true },
  });
  if (!product) return { title: "محصول یافت نشد" };
  return {
    title: product.title,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: { select: { id: true, name: true, slug: true } } },
  });

  if (!product) notFound();

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, id: { not: product.id } },
    include: { category: { select: { name: true } } },
    orderBy: { soldCount: "desc" },
    take: 4,
  });

  const percent = getDiscountPercent(product.price, product.discountPrice);
  const effective =
    product.discountPrice !== null && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  return (
    <div className="container py-8">
      {/* breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-400">
        <Link href="/" className="transition hover:text-primary-700">خانه</Link>
        <span>/</span>
        <Link href="/products" className="transition hover:text-primary-700">محصولات</Link>
        <span>/</span>
        <Link
          href={`/products?category=${encodeURIComponent(product.category.slug)}`}
          className="transition hover:text-primary-700"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="line-clamp-1 font-medium text-slate-600">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* تصویر */}
        <div className="card relative overflow-hidden p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.title}
            className="aspect-square w-full rounded-2xl object-cover"
          />
          {percent !== null && (
            <span className="badge absolute start-7 top-7 bg-rose-500 text-white">
              {formatNumber(percent)}٪ تخفیف
            </span>
          )}
        </div>

        {/* اطلاعات */}
        <div className="flex flex-col">
          <Link
            href={`/products?category=${encodeURIComponent(product.category.slug)}`}
            className="badge w-fit bg-primary-50 text-primary-700 transition hover:bg-primary-100"
          >
            {product.category.name}
          </Link>

          <h1 className="mt-3 text-2xl font-extrabold leading-relaxed text-slate-800">
            {product.title}
          </h1>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600">
            <BadgeCheck className="h-4 w-4" />
            {product.soldCount > 0
              ? `${formatNumber(product.soldCount)} فروش موفق`
              : "کالای جدید"}
          </div>

          {/* قیمت */}
          <div className="card mt-5 flex items-end justify-between p-5">
            <div>
              {percent !== null && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="badge bg-rose-100 text-rose-600">
                    {formatNumber(percent)}٪ تخفیف
                  </span>
                </div>
              )}
              <p className="mt-1.5 text-2xl font-extrabold text-slate-800">
                {formatPrice(effective)}
              </p>
            </div>
            <div className="text-end">
              {product.stock > 0 ? (
                <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                  <PackageCheck className="h-4 w-4" />
                  موجود در انبار
                  <span className="text-xs text-slate-400">
                    ({formatNumber(product.stock)} عدد)
                  </span>
                </p>
              ) : (
                <p className="text-sm font-medium text-rose-600">ناموجود</p>
              )}
            </div>
          </div>

          {/* افزودن به سبد */}
          <div className="mt-5">
            <QuantityAddToCart productId={product.id} stock={product.stock} />
          </div>

          {/* ویژگی‌ها */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { icon: Truck, label: "ارسال سریع" },
              { icon: ShieldCheck, label: "ضمانت اصالت" },
              { icon: BadgeCheck, label: "پرداخت امن" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-white px-2 py-4 text-center"
              >
                <Icon className="h-6 w-6 text-primary-600" strokeWidth={1.6} />
                <span className="text-xs font-medium text-slate-600">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* توضیحات */}
      <div className="card mt-8 p-6">
        <h2 className="text-lg font-extrabold text-slate-800">توضیحات محصول</h2>
        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
          {product.description}
        </p>
      </div>

      {/* محصولات مرتبط */}
      {related.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1.5 rounded-full bg-primary-600" aria-hidden />
            <h2 className="text-xl font-extrabold text-slate-800">محصولات مشابه</h2>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={{
                  id: item.id,
                  title: item.title,
                  slug: item.slug,
                  image: item.image,
                  price: item.price,
                  discountPrice: item.discountPrice,
                  stock: item.stock,
                  categoryName: item.category?.name,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
