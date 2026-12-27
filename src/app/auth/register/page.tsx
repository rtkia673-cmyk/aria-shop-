import { Suspense } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { SITE_NAME } from "@/lib/constants";
import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = { title: "ثبت‌نام" };

export default function RegisterPage() {
  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-10">
      <div className="card w-full max-w-md p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-extrabold text-slate-800">ساخت حساب در {SITE_NAME}</h1>
          <p className="text-sm text-slate-500">در چند ثانیه عضو شوید و خرید را شروع کنید</p>
        </div>

        <div className="mt-8">
          <Suspense fallback={null}>
            <RegisterForm />
          </Suspense>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          قبلاً ثبت‌نام کرده‌اید؟{" "}
          <Link href="/auth/login" className="font-bold text-primary-700 hover:underline">
            وارد شوید
          </Link>
        </p>
      </div>
    </div>
  );
}
