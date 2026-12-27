"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Check, Loader2, ShoppingCart } from "lucide-react";
import { addToCartAction } from "@/actions/cart";

/**
 * دکمه افزودن به سبد خرید
 * - کاربر مهمان به صفحه ورود هدایت می‌شود
 * - خطا و موفقیت به‌صورت بازخورد کوتاه نمایش داده می‌شود
 */
export default function AddToCartButton({
  productId,
  stock,
  quantity = 1,
  variant = "full",
  className,
  label = "افزودن به سبد خرید",
}: {
  productId: string;
  stock: number;
  quantity?: number;
  variant?: "full" | "icon";
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<"idle" | "added" | "error">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleClick() {
    if (timerRef.current) clearTimeout(timerRef.current);
    setState("idle");
    setFeedback(null);

    startTransition(async () => {
      const result = await addToCartAction(productId, quantity);

      if (result.requiresLogin) {
        router.push(`/auth/login?callbackUrl=${encodeURIComponent(pathname)}`);
        return;
      }

      if (!result.success) {
        setState("error");
        setFeedback(result.error ?? "خطایی رخ داد");
      } else {
        setState("added");
        setFeedback(result.message ?? "به سبد خرید اضافه شد");
        router.refresh();
      }

      timerRef.current = setTimeout(() => {
        setState("idle");
        setFeedback(null);
      }, 2600);
    });
  }

  if (stock < 1) {
    if (variant === "icon") {
      return (
        <span
          className="flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-xl bg-slate-100 text-slate-300"
          title="ناموجود"
        >
          <ShoppingCart className="h-5 w-5" />
        </span>
      );
    }
    return (
      <button type="button" disabled className="btn-outline w-full cursor-not-allowed opacity-60">
        ناموجود
      </button>
    );
  }

  const isAdded = state === "added";
  const isError = state === "error";

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        title={feedback ?? label}
        aria-label={label}
        className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl transition-all active:scale-90 disabled:opacity-60 ${
          isAdded
            ? "bg-emerald-500 text-white"
            : isError
              ? "bg-rose-100 text-rose-600"
              : "bg-primary-600 text-white hover:bg-primary-700"
        }`}
      >
        {pending ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : isAdded ? (
          <Check className="h-5 w-5" />
        ) : (
          <ShoppingCart className="h-5 w-5" />
        )}
      </button>
    );
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={
          className ??
          `btn-primary w-full ${isAdded ? "!bg-emerald-600 hover:!bg-emerald-700" : ""} ${isError ? "!bg-rose-600 hover:!bg-rose-700" : ""}`
        }
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            در حال افزودن...
          </>
        ) : isAdded ? (
          <>
            <Check className="h-4 w-4" />
            {feedback}
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" />
            {label}
          </>
        )}
      </button>
      {isError && feedback && <p className="form-error text-center">{feedback}</p>}
    </div>
  );
}
