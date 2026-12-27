"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import AddToCartButton from "./AddToCartButton";
import { formatNumber } from "@/lib/format";

/** انتخاب تعداد + افزودن به سبد (صفحه جزئیات محصول) */
export default function QuantityAddToCart({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
}) {
  const maxQuantity = Math.min(stock, 10);
  const [quantity, setQuantity] = useState(1);

  function decrease() {
    setQuantity((q) => Math.max(1, q - 1));
  }
  function increase() {
    setQuantity((q) => Math.min(maxQuantity, q + 1));
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-white">
        <button
          type="button"
          onClick={increase}
          disabled={quantity >= maxQuantity}
          aria-label="افزایش تعداد"
          className="flex h-full w-11 items-center justify-center text-slate-600 transition hover:text-primary-700 disabled:opacity-40"
        >
          <Plus className="h-4 w-4" />
        </button>
        <span className="w-10 text-center text-sm font-bold text-slate-800">
          {formatNumber(quantity)}
        </span>
        <button
          type="button"
          onClick={decrease}
          disabled={quantity <= 1}
          aria-label="کاهش تعداد"
          className="flex h-full w-11 items-center justify-center text-slate-600 transition hover:text-primary-700 disabled:opacity-40"
        >
          <Minus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1">
        <AddToCartButton productId={productId} stock={stock} quantity={quantity} />
      </div>
    </div>
  );
}
