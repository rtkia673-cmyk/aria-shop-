"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, Menu, PackageSearch, X } from "lucide-react";
import { logoutAction } from "@/actions/auth";

type MenuCategory = { id: string; name: string; slug: string };
type MenuUser = { firstName: string; lastName: string; role: "USER" | "ADMIN" } | null;

/** منوی موبایل */
export default function MobileMenu({
  categories,
  user,
}: {
  categories: MenuCategory[];
  user: MenuUser;
}) {
  const [open, setOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);

  function close() {
    setOpen(false);
    setCatsOpen(false);
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="باز و بسته کردن منو"
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-50 border-b border-slate-100 bg-white shadow-card-hover animate-fade-in">
          <nav className="container flex flex-col gap-1 py-4">
            <Link href="/" onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              صفحه اصلی
            </Link>
            <Link href="/products" onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              همه محصولات
            </Link>
            <Link href="/products?discount=1" onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
              تخفیف‌دارها
            </Link>

            <button
              type="button"
              onClick={() => setCatsOpen((v) => !v)}
              className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              دسته‌بندی‌ها
              <ChevronDown className={`h-4 w-4 transition ${catsOpen ? "rotate-180" : ""}`} />
            </button>
            {catsOpen && (
              <div className="ms-3 flex flex-col border-s-2 border-slate-100 ps-3">
                {categories.length === 0 && (
                  <span className="px-3 py-2 text-xs text-slate-400">دسته‌بندی‌ای ثبت نشده است</span>
                )}
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?category=${encodeURIComponent(cat.slug)}`}
                    onClick={close}
                    className="rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-3 border-t border-slate-100 pt-3">
              {user ? (
                <>
                  <Link href="/orders" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50">
                    <PackageSearch className="h-4 w-4 text-slate-400" />
                    سفارش‌های من
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link href="/admin" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50">
                      <LayoutDashboard className="h-4 w-4 text-slate-400" />
                      پنل مدیریت
                    </Link>
                  )}
                  <form action={logoutAction}>
                    <button type="submit" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-rose-600 transition hover:bg-rose-50">
                      <LogOut className="h-4 w-4" />
                      خروج از حساب
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex gap-2 px-3 pb-2">
                  <Link href="/auth/login" onClick={close} className="btn-outline flex-1">
                    ورود
                  </Link>
                  <Link href="/auth/register" onClick={close} className="btn-primary flex-1">
                    ثبت‌نام
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
