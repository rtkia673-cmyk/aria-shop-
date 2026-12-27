import Link from "next/link";
import { formatNumber, formatPrice, getDiscountPercent } from "@/lib/format";
import AddToCartButton from "./AddToCartButton";

export type ProductCardData = {
  id: string;
  title: string;
  slug: string;
  image: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  categoryName?: string;
};

/** کارت محصول با انیمیشن Hover، نشان تخفیف و دکمه افزودن به سبد */
export default function ProductCard({ product }: { product: ProductCardData }) {
  const percent = getDiscountPercent(product.price, product.discountPrice);
  const effective =
    product.discountPrice !== null && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  return (
    <div className="card group relative flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-slate-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {percent !== null && (
          <span className="badge absolute start-3 top-3 bg-rose-500 text-white">
            {formatNumber(percent)}٪ تخفیف
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute inset-0 flex items-center justify-center bg-slate-900/40 text-sm font-bold text-white backdrop-blur-[2px]">
            ناموجود
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.categoryName && (
          <span className="text-xs text-slate-400">{product.categoryName}</span>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 min-h-[2.75rem] text-sm font-medium leading-6 text-slate-700 transition hover:text-primary-700"
        >
          {product.title}
        </Link>

        <div className="mt-3 flex items-end justify-between gap-2 pt-1">
          <div>
            {percent !== null && (
              <span className="block text-xs text-slate-400 line-through">
                {formatPrice(product.price)}
              </span>
            )}
            <span className="text-sm font-extrabold text-slate-800">
              {formatPrice(effective)}
            </span>
          </div>
          <AddToCartButton productId={product.id} stock={product.stock} variant="icon" />
        </div>
      </div>
    </div>
  );
}
