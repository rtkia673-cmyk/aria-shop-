import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getCartItemCount } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { formatNumber } from "@/lib/format";
import { SITE_NAME } from "@/lib/constants";
import SearchBar from "@/components/product/SearchBar";
import UserMenu from "./UserMenu";
import MobileMenu from "./MobileMenu";

/** هدر اصلی فروشگاه — لوگو، منو، جستجو، سبد خرید و منوی کاربر */
export default async function Header() {
  const user = await getCurrentUser();
  const cartCount = user ? await getCartItemCount(user.id) : 0;
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
      <div className="container relative flex h-16 items-center gap-4">
        {/* لوگو */}
        <Link href="/" className="flex flex-none items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold text-slate-800">{SITE_NAME}</span>
        </Link>

        {/* منوی دسکتاپ */}
        <nav className="hidden items-center gap-1 lg:flex">
          <Link href="/" className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
            صفحه اصلی
          </Link>
          <Link href="/products" className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
            همه محصولات
          </Link>
          <Link href="/products?discount=1" className="rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50">
            تخفیف‌دارها
          </Link>
          <details className="group relative">
            <summary className="flex cursor-pointer list-none items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 [&::-webkit-details-marker]:hidden">
              دسته‌بندی‌ها
            </summary>
            <div className="invisible absolute top-full z-50 mt-1 w-56 rounded-2xl border border-slate-100 bg-white p-2 opacity-0 shadow-card-hover transition-all group-open:visible group-open:opacity-100">
              {categories.length === 0 && (
                <span className="block px-3 py-2 text-xs text-slate-400">دسته‌بندی‌ای ثبت نشده است</span>
              )}
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="block rounded-xl px-3 py-2 text-sm text-slate-700 transition hover:bg-primary-50 hover:text-primary-700"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </details>
        </nav>

        {/* جستجو */}
        <div className="hidden max-w-xl flex-1 md:block">
          <SearchBar />
        </div>

        {/* اکشن‌ها */}
        <div className="ms-auto flex flex-none items-center gap-2">
          <Link
            href="/cart"
            aria-label="سبد خرید"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -end-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
                {formatNumber(cartCount)}
              </span>
            )}
          </Link>
          <UserMenu
            user={
              user
                ? { firstName: user.firstName, lastName: user.lastName, email: user.email, role: user.role }
                : null
            }
          />
          <MobileMenu
            categories={categories}
            user={user ? { firstName: user.firstName, lastName: user.lastName, role: user.role } : null}
          />
        </div>
      </div>

      {/* جستجوی موبایل */}
      <div className="border-t border-slate-100 px-4 py-2.5 md:hidden">
        <SearchBar />
      </div>
    </header>
  );
}
