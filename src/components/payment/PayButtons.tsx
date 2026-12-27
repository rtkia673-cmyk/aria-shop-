"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck, XCircle } from "lucide-react";
import { payMockOrderAction, cancelMockPaymentAction } from "@/actions/orders";

/** دکمه‌های پرداخت/انصراف در درگاه آزمایشی */
export default function PayButtons({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pendingPay, startPay] = useTransition();
  const [pendingCancel, startCancel] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function pay() {
    setError(null);
    startPay(async () => {
      const result = await payMockOrderAction(orderId);
      // در پرداخت موفق، اکشن به صفحه فاکتور ریدایرکت می‌کند
      if (result && !result.success) {
        setError(result.error ?? "پرداخت ناموفق بود");
      }
    });
  }

  function cancel() {
    setError(null);
    startCancel(async () => {
      await cancelMockPaymentAction(orderId);
      router.refresh();
    });
  }

  const pending = pendingPay || pendingCancel;

  return (
    <div className="space-y-4">
      {error && (
        <p className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
          <XCircle className="h-4 w-4 flex-none" />
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={pay}
        disabled={pending}
        className="btn-primary w-full bg-emerald-600 py-3.5 text-base hover:bg-emerald-700 disabled:opacity-60"
      >
        {pendingPay ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            در حال پردازش پرداخت...
          </>
        ) : (
          <>
            <CheckCircle2 className="h-5 w-5" />
            پرداخت و تأیید نهایی
          </>
        )}
      </button>

      <button
        type="button"
        onClick={cancel}
        disabled={pending}
        className="btn-outline w-full py-3.5 disabled:opacity-60"
      >
        {pendingCancel ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            در حال بازگشت...
          </>
        ) : (
          "انصراف و بازگشت"
        )}
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5" />
        این یک درگاه آزمایشی است؛ هیچ پول واقعی جابجا نمی‌شود.
      </p>
    </div>
  );
}
