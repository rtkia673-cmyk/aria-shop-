import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck, Headset } from "lucide-react";

/** بنر تبلیغاتی اصلی صفحه اول */
export default function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-primary-700 via-primary-600 to-primary-500 text-white shadow-card-hover">
      {/* شکل‌های تزئینی */}
      <div className="absolute -start-16 -top-16 h-64 w-64 rounded-full bg-white/10" aria-hidden />
      <div className="absolute -bottom-24 start-1/3 h-72 w-72 rounded-full bg-white/10" aria-hidden />
      <div className="absolute -end-10 top-10 h-40 w-40 rounded-full bg-white/10" aria-hidden />

      <div className="relative z-10 flex flex-col items-start gap-6 px-6 py-12 sm:px-10 md:py-16 lg:px-14">
        <span className="badge border border-white/30 bg-white/15 px-3 py-1.5 text-white">
          🎉 جشنواره فروش ویژه — تا ۳۰٪ تخفیف
        </span>
        <h1 className="max-w-2xl text-2xl font-extrabold leading-relaxed sm:text-3xl md:text-4xl md:leading-relaxed">
          خرید آسان، قیمت مناسب،
          <br />
          ارسال سریع به سراسر کشور
        </h1>
        <p className="max-w-xl text-sm leading-7 text-primary-100 md:text-base">
          موبایل، لپ‌تاپ، هدفون و لوازم جانبی اورجینال را با ضمانت اصالت کالا و
          پرداخت امن از آریا شاپ بخرید.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary-700 shadow-md transition hover:bg-primary-50"
          >
            شروع خرید
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link
            href="/products?discount=1"
            className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
          >
            مشاهده تخفیف‌ها
          </Link>
        </div>

        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-primary-100">
          <span className="flex items-center gap-1.5">
            <Truck className="h-4 w-4" /> ارسال رایگان بالای ۵ میلیون تومان
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" /> ضمانت اصالت کالا
          </span>
          <span className="flex items-center gap-1.5">
            <Headset className="h-4 w-4" /> پشتیبانی سفارش‌ها
          </span>
        </div>
      </div>
    </section>
  );
}
