"use client";

import { RotateCcw } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-16 text-center">
      <h1 className="text-2xl font-bold text-slate-800">خطایی رخ داد!</h1>
      <p className="text-slate-500">مشکلی در پردازش درخواست پیش آمد. لطفاً دوباره تلاش کنید.</p>
      <button onClick={reset} className="btn-primary">
        <RotateCcw className="h-4 w-4" />
        تلاش مجدد
      </button>
    </div>
  );
}
