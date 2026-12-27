"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Store,
  Tags,
  Users,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const NAV_ITEMS: AdminNavItem[] = [
  { href: "/admin", label: "داشبورد", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingCart },
  { href: "/admin/products", label: "محصولات", icon: Package },
  { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: Tags },
  { href: "/admin/users", label: "کاربران", icon: Users },
];

function isActive(pathname: string, item: AdminNavItem): boolean {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}

/** منوی کنار پنل مدیریت (عمودی در دسکتاپ، افقی در موبایل) */
export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* دسکتاپ */}
      <aside className="sticky top-0 hidden h-screen w-60 flex-none flex-col bg-slate-900 lg:flex print:hidden">
        <Link href="/admin" className="flex items-center gap-3 px-6 py-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white">
            <Store className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-white">پنل مدیریت</p>
            <p className="text-[11px] text-slate-400">آریا شاپ</p>
          </div>
        </Link>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-primary-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="mx-3 mb-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
        >
          <Store className="h-5 w-5" />
          مشاهده فروشگاه
        </Link>
      </aside>

      {/* موبایل */}
      <nav className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-slate-900 px-4 py-3 scrollbar-thin lg:hidden print:hidden">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-none items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                active ? "bg-primary-600 text-white" : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
