"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { updateOrderStatusAction } from "@/actions/admin/orders";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import type { OrderStatus } from "@prisma/client";

/** تغییر وضعیت سفارش توسط مدیر */
export default function OrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isFinal = currentStatus === "DELIVERED" || currentStatus === "CANCELLED";

  if (isFinal) {
    return (
      <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
        این سفارش وضعیت نهایی دارد و قابل تغییر نیست.
      </p>
    );
  }

  function onSubmit() {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await updateOrderStatusAction(orderId, status);
      if (!result.success) {
        setError(result.error ?? "تغییر وضعیت ناموفق بود");
        return;
      }
      setSuccess("وضعیت سفارش به‌روزرسانی شد");
      router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2.5">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
          className="input flex-1"
        >
          {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((key) => (
            <option key={key} value={key}>
              {ORDER_STATUS_LABELS[key]}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onSubmit}
          disabled={pending || status === currentStatus}
          className="btn-primary flex-none px-4"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <Save className="h-4 w-4" />
              ذخیره
            </>
          )}
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}
      {success && <p className="text-xs text-emerald-600">{success}</p>}

      {status === "CANCELLED" && (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-700">
          ⚠️ با لغو سفارش پرداخت‌شده، موجودی کالاها به انبار برمی‌گردد.
        </p>
      )}
    </div>
  );
}
