"use client";

import { useRouter } from "next/navigation";

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "bestselling", label: "پرفروش‌ترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
] as const;

/** انتخاب ترتیب نمایش محصولات */
export default function SortSelect({ current }: { current: string }) {
  const router = useRouter();

  function onChange(value: string) {
    const params = new URLSearchParams();
    for (const [key, val] of Object.entries(windowSearchParams())) {
      if (val && key !== "sort") params.set(key, val);
    }
    if (value !== "newest") params.set("sort", value);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function windowSearchParams(): Record<string, string> {
    const result: Record<string, string> = {};
    if (typeof window !== "undefined") {
      const search = new URLSearchParams(window.location.search);
      search.forEach((value, key) => {
        result[key] = value;
      });
    }
    return result;
  }

  return (
    <label className="flex items-center gap-2 text-sm text-slate-500">
      <span className="hidden sm:inline">ترتیب:</span>
      <select
        value={current}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
