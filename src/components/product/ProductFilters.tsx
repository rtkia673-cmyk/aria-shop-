"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";

type FilterCategory = { id: string; name: string; slug: string };

/** فیلترهای کنار صفحه محصولات: دسته‌بندی، محدوده قیمت، موجودی، تخفیف */
export default function ProductFilters({
  categories,
  current,
}: {
  categories: FilterCategory[];
  current: {
    q: string;
    category: string;
    min: string;
    max: string;
    discount: boolean;
    inStock: boolean;
  };
}) {
  const router = useRouter();
  const [category, setCategory] = useState(current.category);
  const [min, setMin] = useState(current.min);
  const [max, setMax] = useState(current.max);
  const [discount, setDiscount] = useState(current.discount);
  const [inStock, setInStock] = useState(current.inStock);

  function pushParams(next: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      q: current.q || undefined,
      category,
      min,
      max,
      discount: discount ? "1" : undefined,
      inStock: inStock ? "1" : undefined,
      ...next,
    };
    for (const [key, value] of Object.entries(merged)) {
      if (value) params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  function clearAll() {
    setCategory("");
    setMin("");
    setMax("");
    setDiscount(false);
    setInStock(false);
    const params = new URLSearchParams();
    if (current.q) params.set("q", current.q);
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  }

  const hasFilters = Boolean(
    current.category || current.min || current.max || current.discount || current.inStock
  );

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
          <SlidersHorizontal className="h-4 w-4 text-primary-600" />
          فیلترها
        </h3>
        {hasFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="flex items-center gap-1 text-xs text-rose-600 transition hover:text-rose-700"
          >
            <X className="h-3.5 w-3.5" />
            حذف فیلترها
          </button>
        )}
      </div>

      {/* دسته‌بندی */}
      <div className="mt-5">
        <h4 className="mb-2.5 text-xs font-bold text-slate-500">دسته‌بندی</h4>
        <div className="flex max-h-56 flex-col gap-1 overflow-y-auto scrollbar-thin pe-1">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              pushParams({ category: undefined });
            }}
            className={`rounded-lg px-3 py-2 text-start text-sm transition ${
              !category ? "bg-primary-50 font-bold text-primary-700" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            همه دسته‌ها
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                pushParams({ category: cat.slug });
              }}
              className={`rounded-lg px-3 py-2 text-start text-sm transition ${
                category === cat.slug
                  ? "bg-primary-50 font-bold text-primary-700"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* محدوده قیمت */}
      <div className="mt-6">
        <h4 className="mb-2.5 text-xs font-bold text-slate-500">محدوده قیمت (تومان)</h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            placeholder="از"
            value={min}
            onChange={(e) => setMin(e.target.value)}
            className="input px-3 py-2 text-center"
            min={0}
          />
          <span className="text-slate-400">—</span>
          <input
            type="number"
            inputMode="numeric"
            placeholder="تا"
            value={max}
            onChange={(e) => setMax(e.target.value)}
            className="input px-3 py-2 text-center"
            min={0}
          />
        </div>
        <button
          type="button"
          onClick={() => pushParams({ min: min || undefined, max: max || undefined })}
          className="btn-outline mt-3 w-full py-2"
        >
          اعمال قیمت
        </button>
      </div>

      {/* گزینه‌های سریع */}
      <div className="mt-6 space-y-2.5">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={discount}
            onChange={(e) => {
              setDiscount(e.target.checked);
              pushParams({ discount: e.target.checked ? "1" : undefined });
            }}
            className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
          />
          فقط محصولات تخفیف‌دار
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => {
              setInStock(e.target.checked);
              pushParams({ inStock: e.target.checked ? "1" : undefined });
            }}
            className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
          />
          فقط کالاهای موجود
        </label>
      </div>
    </div>
  );
}
