"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Minus, Plus, Trash2 } from "lucide-react";
import {
  updateCartItemQuantityAction,
  removeCartItemAction,
  clearCartAction,
} from "@/actions/cart";
import { formatNumber, formatPrice } from "@/lib/format";

export type CartRow = {
  id: string;
  title: string;
  slug: string;
  image: string;
  unitPrice: number;
  effectivePrice: number;
  quantity: number;
  stock: number;
};

/** ردیف‌های سبد خرید با کنترل تعداد و حذف — تغییرات با Server Action اعمال می‌شود */
export default function CartItems({ items }: { items: CartRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [clearing, startClearing] = useTransition();

  function run(action: () => Promise<unknown>) {
    startTransition(async () => {
      await action();
      router.refresh();
    });
  }

  return (
    <div className="card divide-y divide-slate-100">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-sm font-extrabold text-slate-800">
          اقلام سبد خرید ({formatNumber(items.length)} قلم)
        </h2>
        <button
          type="button"
          onClick={() =>
            startClearing(async () => {
              await clearCartAction();
              router.refresh();
            })
          }
          disabled={clearing}
          className="flex items-center gap-1.5 text-xs font-medium text-rose-600 transition hover:text-rose-700 disabled:opacity-50"
        >
          {clearing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
          حذف همه
        </button>
      </div>

      {items.map((item) => {
        const isRowPending = pending;
        return (
          <div key={item.id} className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${isRowPending ? "opacity-60" : ""}`}>
            <Link href={`/products/${item.slug}`} className="flex-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                className="h-20 w-20 rounded-xl border border-slate-100 object-cover"
              />
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${item.slug}`}
                className="line-clamp-1 text-sm font-bold text-slate-700 transition hover:text-primary-700"
              >
                {item.title}
              </Link>
              <p className="mt-1.5 text-xs text-slate-400">
                قیمت واحد: {formatPrice(item.effectivePrice)}
                {item.unitPrice !== item.effectivePrice && (
                  <span className="ms-2 line-through">{formatPrice(item.unitPrice)}</span>
                )}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                حداکثر موجودی: {formatNumber(item.stock)}
              </p>
            </div>

            {/* کنترل تعداد */}
            <div className="flex h-10 flex-none items-center rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => run(() => updateCartItemQuantityAction(item.id, item.quantity + 1))}
                disabled={pending || item.quantity >= item.stock || item.quantity >= 99}
                aria-label="افزایش تعداد"
                className="flex h-full w-9 items-center justify-center text-slate-600 transition hover:text-primary-700 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
              <span className="w-9 text-center text-sm font-bold text-slate-800">
                {formatNumber(item.quantity)}
              </span>
              <button
                type="button"
                onClick={() => run(() => updateCartItemQuantityAction(item.id, item.quantity - 1))}
                disabled={pending || item.quantity <= 1}
                aria-label="کاهش تعداد"
                className="flex h-full w-9 items-center justify-center text-slate-600 transition hover:text-primary-700 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>

            {/* مبلغ + حذف */}
            <div className="flex flex-none items-center gap-3">
              <span className="min-w-28 text-sm font-extrabold text-slate-800">
                {formatPrice(item.effectivePrice * item.quantity)}
              </span>
              <button
                type="button"
                onClick={() => run(() => removeCartItemAction(item.id))}
                disabled={pending}
                aria-label="حذف از سبد"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
