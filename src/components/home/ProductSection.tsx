import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductCard, { type ProductCardData } from "@/components/product/ProductCard";

/** بخش «جدیدترین/پرفروش/تخفیف‌دار» در صفحه اصلی */
export default function ProductSection({
  title,
  href,
  products,
  accent = false,
}: {
  title: string;
  href: string;
  products: ProductCardData[];
  accent?: boolean;
}) {
  if (products.length === 0) return null;

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span
            className={`h-7 w-1.5 rounded-full ${accent ? "bg-rose-500" : "bg-primary-600"}`}
            aria-hidden
          />
          <h2 className="text-xl font-extrabold text-slate-800">{title}</h2>
        </div>
        <Link
          href={href}
          className="flex items-center gap-1.5 text-sm font-medium text-primary-700 transition hover:text-primary-800"
        >
          مشاهده همه
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
