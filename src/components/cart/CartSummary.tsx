import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatPrice, formatNumber } from "@/lib/format";
import type { CartTotals } from "@/lib/cart";

/** خلاصه مبالغ سبد خرید */
export default function CartSummary({
  totals,
  itemCount,
  hasItems,
}: {
  totals: CartTotals;
  itemCount: number;
  hasItems: boolean;
}) {
  const remainingForFreeShipping = FREE_SHIPPING_THRESHOLD - (totals.subtotal - totals.discount);

  return (
    <div className="card sticky top-24 p-6">
      <h2 className="text-sm font-extrabold text-slate-800">خلاصه سفارش</h2>

      <dl className="mt-5 space-y-3.5 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">تعداد اقلام</dt>
          <dd className="font-medium text-slate-700">{formatNumber(itemCount)}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">قیمت کالاها</dt>
          <dd className="font-medium text-slate-700">{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 && (
          <div className="flex items-center justify-between">
            <dt className="text-rose-600">سود شما از تخفیف</dt>
            <dd className="font-medium text-rose-600">{formatPrice(totals.discount)}</dd>
          </div>
        )}
        <div className="flex items-center justify-between">
          <dt className="text-slate-500">هزینه ارسال</dt>
          <dd className="font-medium text-slate-700">
            {totals.shippingCost === 0 ? (
              <span className="text-emerald-600">رایگان</span>
            ) : (
              formatPrice(totals.shippingCost)
            )}
          </dd>
        </div>
        <div className="border-t border-dashed border-slate-200 pt-3.5">
          <div className="flex items-center justify-between">
            <dt className="font-bold text-slate-800">مبلغ قابل پرداخت</dt>
            <dd className="text-lg font-extrabold text-primary-700">{formatPrice(totals.total)}</dd>
          </div>
        </div>
      </dl>

      {hasItems && remainingForFreeShipping > 0 && (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-700">
          🚚 تنها {formatPrice(remainingForFreeShipping)} تا ارسال رایگان باقی مانده است!
        </p>
      )}

      <Link
        href="/checkout"
        aria-disabled={!hasItems}
        className={`mt-5 btn-primary w-full ${!hasItems ? "pointer-events-none opacity-50" : ""}`}
      >
        <ShoppingCart className="h-4 w-4" />
        ادامه فرآیند خرید
      </Link>
    </div>
  );
}
