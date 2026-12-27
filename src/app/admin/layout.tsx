import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, Store } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";

export const metadata: Metadata = { title: "پنل مدیریت" };

/** قالب پنل مدیریت — فقط برای نقش ADMIN (گارد در layout و middleware و اکشن‌ها) */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="lg:flex">
        <AdminSidebar />

        <div className="min-w-0 flex-1">
          {/* نوار بالای پنل */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 print:hidden md:px-6">
            <p className="text-sm font-bold text-slate-700">پنل مدیریت آریا شاپ</p>
            <div className="flex items-center gap-2">
              <Link href="/" className="btn-outline px-3.5 py-2 text-xs">
                <Store className="h-3.5 w-3.5" />
                مشاهده سایت
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  خروج
                </button>
              </form>
            </div>
          </div>

          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
