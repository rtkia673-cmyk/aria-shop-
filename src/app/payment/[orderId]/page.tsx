import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { Landmark, Lock } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, shortOrderCode } from "@/lib/format";
import PayButtons from "@/components/payment/PayButtons";

export const metadata = { title: "درگاه پرداخت" };

/**
 * درگاه پرداخت آزمایشی (Mock Gateway)
 * در اتصال به درگاه واقعی، کاربر به آدرس بانک هدایت می‌شود و این صفحه فقط برای تست است.
 */
export default async function MockPaymentPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const user = await requireUser();

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== user.id) {
    notFound();
  }

  // سفارش‌های پرداخت‌شده نیازی به درگاه ندارند
  if (order.status !== "PENDING_PAYMENT") {
    redirect(`/orders/${order.id}`);
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-gradient-to-b from-slate-800 to-slate-900 px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl animate-fade-up">
        {/* هدر درگاه */}
        <div className="flex items-center justify-between bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Landmark className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-slate-800">درگاه پرداخت آزمایشی</p>
              <p className="text-xs text-slate-400">بانک آریا (Mock)</p>
            </div>
          </div>
          <span className="badge bg-amber-100 text-amber-700">محیط تست</span>
        </div>

        <div className="px-6 py-6">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">پذیرنده</span>
              <span className="font-bold text-slate-700">فروشگاه آریا شاپ</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-sm">
              <span className="text-slate-500">شماره سفارش</span>
              <span dir="ltr" className="font-medium text-slate-700">
                #{shortOrderCode(order.id)}
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-sm">
              <span className="text-slate-500">گیرنده</span>
              <span className="font-medium text-slate-700">{order.recipientName}</span>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5 text-center">
            <p className="text-xs text-slate-500">مبلغ قابل پرداخت</p>
            <p className="mt-2 text-2xl font-extrabold text-emerald-700">
              {formatPrice(order.total)}
            </p>
          </div>

          <div className="mt-6">
            <PayButtons orderId={order.id} />
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <Lock className="h-3 w-3" />
            اتصال شما امن است — شبیه‌سازی درگاه بانکی برای محیط توسعه
          </p>
        </div>
      </div>
    </div>
  );
}
