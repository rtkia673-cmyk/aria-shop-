import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatNumber } from "@/lib/format";

/** صفحه‌بندی با حفظ پارامترهای جستجو */
export default function Pagination({
  currentPage,
  totalPages,
  searchParams,
  basePath = "/products",
}: {
  currentPage: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
  basePath?: string;
}) {
  if (totalPages <= 1) return null;

  function buildHref(page: number): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value && key !== "page") params.set(key, value);
    }
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  // پنجره شماره صفحات حول صفحه فعلی
  const pages: number[] = [];
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const end = Math.min(totalPages, Math.max(currentPage + 2, 5));
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="صفحه‌بندی">
      {currentPage > 1 ? (
        <Link href={buildHref(currentPage - 1)} className="flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 transition hover:bg-slate-50">
          <ChevronRight className="h-4 w-4" />
          قبلی
        </Link>
      ) : (
        <span className="flex h-9 cursor-not-allowed items-center gap-1 rounded-xl border border-slate-100 bg-slate-50 px-3 text-sm text-slate-300">
          <ChevronRight className="h-4 w-4" />
          قبلی
        </span>
      )}

      {start > 1 && <span className="px-1 text-slate-400">…</span>}
      {pages.map((page) => (
        <Link
          key={page}
          href={buildHref(page)}
          className={`flex h-9 w-9 items-center justify-center rounded-xl border text-sm transition ${
            page === currentPage
              ? "border-primary-600 bg-primary-600 font-bold text-white"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          {formatNumber(page)}
        </Link>
      ))}
      {end < totalPages && <span className="px-1 text-slate-400">…</span>}

      {currentPage < totalPages ? (
        <Link href={buildHref(currentPage + 1)} className="flex h-9 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600 transition hover:bg-slate-50">
          بعدی
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className="flex h-9 cursor-not-allowed items-center gap-1 rounded-xl border border-slate-100 bg-slate-50 px-3 text-sm text-slate-300">
          بعدی
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
