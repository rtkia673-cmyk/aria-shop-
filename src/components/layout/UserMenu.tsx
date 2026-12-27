"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, LogOut, PackageSearch } from "lucide-react";
import { logoutAction } from "@/actions/auth";

type MenuUser = {
  firstName: string;
  lastName: string;
  email: string;
  role: "USER" | "ADMIN";
};

/** منوی کاربر (نام، سفارش‌ها، پنل مدیریت، خروج) */
export default function UserMenu({ user }: { user: MenuUser | null }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) {
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Link href="/auth/login" className="btn-outline px-4 py-2">
          ورود
        </Link>
        <Link href="/auth/register" className="btn-primary px-4 py-2">
          ثبت‌نام
        </Link>
      </div>
    );
  }

  const initial = user.firstName.trim().charAt(0) || "ك";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 transition hover:border-primary-300 hover:bg-primary-50"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-sm font-bold text-white">
          {initial}
        </span>
        <span className="hidden max-w-24 truncate text-sm font-medium text-slate-700 md:block">
          {user.firstName}
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card-hover animate-fade-in">
          <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-3">
            <p className="truncate text-sm font-bold text-slate-800">
              {user.firstName} {user.lastName}
            </p>
            <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <div className="p-2">
            <Link
              href="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
            >
              <PackageSearch className="h-5 w-5 text-slate-400" />
              سفارش‌های من
            </Link>
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <LayoutDashboard className="h-5 w-5 text-slate-400" />
                پنل مدیریت
              </Link>
            )}
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-rose-600 transition hover:bg-rose-50"
              >
                <LogOut className="h-5 w-5" />
                خروج از حساب
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
