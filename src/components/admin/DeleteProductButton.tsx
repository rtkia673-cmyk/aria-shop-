"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { deleteProductAction } from "@/actions/admin/products";

/** دکمه حذف محصول با تأییدیه — مراحل درخواست کاربر دو بار تأیید می‌شود */
export default function DeleteProductButton({ productId, title }: { productId: string; title: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function confirmDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteProductAction(productId);
      if (result.success) {
        setConfirming(false);
        router.refresh();
      } else {
        setError(result.error ?? "حذف محصول ناموفق بود");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`حذف ${title}`}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50"
        title="حذف محصول"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-fade-up">
            <h3 className="text-sm font-extrabold text-slate-800">حذف محصول</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              آیا از حذف «{title}» مطمئن هستید؟ اقلام سفارش‌های قبلی به‌صورت اسنپ‌شات باقی می‌مانند و این عمل قابل بازگشت نیست.
            </p>
            {error && <p className="form-error">{error}</p>}
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={confirmDelete}
                disabled={pending}
                className="btn-danger flex-1"
              >
                {pending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    در حال حذف...
                  </>
                ) : (
                  "بله، حذف شود"
                )}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={pending}
                className="btn-outline flex-1"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
