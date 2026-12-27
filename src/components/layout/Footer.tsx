import Link from "next/link";
import { Headphones, Mail, MapPin, PhoneCall, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SITE_NAME } from "@/lib/constants";

/** فوتر کامل فروشگاه */
export default async function Footer() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { name: true, slug: true },
    take: 6,
  });

  return (
    <footer className="border-t border-slate-200 bg-white print:hidden">
      {/* ویژگی‌ها */}
      <div className="border-b border-slate-100">
        <div className="container grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[
            { icon: Truck, title: "ارسال سریع", desc: "تحویل به سراسر کشور" },
            { icon: ShieldCheck, title: "ضمانت اصالت", desc: "تمام کالاها اصل و اورجینال" },
            { icon: PhoneCall, title: "پرداخت امن", desc: "درگاه پرداخت مطمئن" },
            { icon: Headphones, title: "پشتیبانی", desc: "پاسخگویی در روزهای کاری" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <Icon className="h-6 w-6" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-700">{title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* درباره */}
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold text-slate-800">{SITE_NAME}</span>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-500">
            {SITE_NAME} فروشگاه اینترنتی با هدف تجربه خریدی آسان، سریع و مطمئن است؛
            انتخاب از میان هزاران کالای اصل با بهترین قیمت و ارسال به سراسر کشور.
          </p>
        </div>

        {/* دسترسی سریع */}
        <div>
          <h3 className="text-sm font-bold text-slate-800">دسترسی سریع</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/" className="text-slate-500 transition hover:text-primary-700">صفحه اصلی</Link></li>
            <li><Link href="/products" className="text-slate-500 transition hover:text-primary-700">همه محصولات</Link></li>
            <li><Link href="/products?discount=1" className="text-slate-500 transition hover:text-primary-700">تخفیف‌دارها</Link></li>
            <li><Link href="/cart" className="text-slate-500 transition hover:text-primary-700">سبد خرید</Link></li>
            <li><Link href="/orders" className="text-slate-500 transition hover:text-primary-700">پیگیری سفارش‌ها</Link></li>
          </ul>
        </div>

        {/* دسته‌بندی‌ها */}
        <div>
          <h3 className="text-sm font-bold text-slate-800">دسته‌بندی‌ها</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/products?category=${encodeURIComponent(cat.slug)}`}
                  className="text-slate-500 transition hover:text-primary-700"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            {categories.length === 0 && <li className="text-xs text-slate-400">ثبت نشده است</li>}
          </ul>
        </div>

        {/* تماس */}
        <div>
          <h3 className="text-sm font-bold text-slate-800">تماس با ما</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-500">
            <li className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 flex-none text-slate-400" />
              تهران، خیابان ولیعصر
            </li>
            <li className="flex items-center gap-2.5">
              <PhoneCall className="h-5 w-5 flex-none text-slate-400" />
              <span dir="ltr">۰۲۱-۹۱۰۰۱۱۰۰</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-5 w-5 flex-none text-slate-400" />
              <span dir="ltr">support@ariashop.example</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-100 py-5">
        <p className="container text-center text-xs text-slate-400">
          © {new Date().getFullYear()} {SITE_NAME} — تمامی حقوق محفوظ است.
        </p>
      </div>
    </footer>
  );
}
