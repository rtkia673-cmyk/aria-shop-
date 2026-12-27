import Link from "next/link";
import { ShoppingBag, RotateCcw } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-16 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary-100">
        <ShoppingBag className="h-12 w-12 text-primary-600" strokeWidth={1.5} />
      </div>
      <div>
        <h1 className="text-3xl font-bold text-slate-800">صفحه پیدا نشد!</h1>
        <p className="mt-3 text-slate-500">
          صفحه‌ای که به دنبال آن هستید وجود ندارد یا حذف شده است.
        </p>
      </div>
      <Link href="/" className="btn-primary">
        <RotateCcw className="h-4 w-4" />
        بازگشت به صفحه اصلی
      </Link>
    </div>
  );
}
