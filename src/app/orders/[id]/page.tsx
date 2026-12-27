import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Phone,
  ReceiptText,
  User,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatNumber, formatPrice, shortOrderCode } from "@/lib/format";
import { retryPaymentAction } from "@/actions/orders";
import StatusBadge from "@/components/ui/StatusBadge";
import OrderTimeline from "@/components/orders/OrderTimeline";
import PrintButton from "@/components/orders/PrintButton";

export const metadata = { title: "فاکتور سفارش" };

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true },
      },
      items: true,
    },
  });

  // امنیت: کاربر فقط فاکتور سفارش خودش را می‌بیند (مدیر همه را می‌بیند)
  if (!order || (order.userId !== user.id && user.role !== "ADMIN")) {
    notFound();
  }

  const payment = typeof sp.payment === "string" ? sp.payment : undefined;

  return (
    <div className="container max-w-4xl py-8">
      <Link
        href="/orders"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-primary-700 print:hidden"
      >
        <ArrowLeft className="h-4 w-4" />
        بازگشت به سفارش‌ها
      </Link>

      {/* پیام نتیجه پرداخت */}
      {payment === "success" && (
        <p className="mb-6 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-700 print:hidden">
          <CheckCircle2 className="h-5 w-5 flex-none" />
          پرداخت با موفقیت انجام شد! سفارش شما در حال پردازش است.
        </p>
      )}
      {payment === "cancelled" && (
        <p className="mb-6 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3.5 text-sm font-medium text-amber-700 print:hidden">
          <AlertTriangle className="h-5 w-5 flex-none" />
          پرداخت لغو شد. می‌توانید بعداً از این صفحه پرداخت را انجام دهید.
        </p>
      )}

      <div className="card overflow-hidden">
        {/* سربرگ فاکتور */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/60 px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-600 text-white">
              <ReceiptText className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold text-slate-800">فاکتور فروش</h1>
              <p dir="ltr" className="text-xs text-slate-400">
                Order #{shortOrderCode(order.id)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
            <PrintButton />
          </div>
        </div>

        <div className="px-6 py-6">
          {/* اطلاعات کلی */}
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <p className="text-slate-500">
              تاریخ ثبت: <span className="font-medium text-slate-700">{formatDateTime(order.createdAt)}</span>
            </p>
            {order.paidAt && (
              <p className="text-slate-500">
                تاریخ پرداخت: <span className="font-medium text-slate-700">{formatDateTime(order.paidAt)}</span>
              </p>
            )}
            {order.paymentRef && (
              <p className="text-slate-500">
                شماره پیگیری پرداخت:{" "}
                <span dir="ltr" className="font-medium text-slate-700">{order.paymentRef}</span>
              </p>
            )}
            {order.userId !== user.id && (
              <p className="text-slate-500">
                خریدار:{" "}
                <span className="font-medium text-slate-700">
                  {order.user.firstName} {order.user.lastName}
                </span>
              </p>
            )}
          </div>

          {/* مراحل سفارش */}
          {order.status !== "CANCELLED" && (
            <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-6">
              <OrderTimeline status={order.status} paidAt={order.paidAt} createdAt={order.createdAt} />
            </div>
          )}
          {order.status === "CANCELLED" && (
            <p className="mt-6 flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
              <AlertTriangle className="h-4 w-4" />
              این سفارش لغو شده است.
            </p>
          )}

          {/* اطلاعات گیرنده و ارسال */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                <User className="h-4 w-4 text-slate-400" />
                اطلاعات گیرنده
              </h3>
              <p className="mt-3 text-sm text-slate-600">{order.recipientName}</p>
              <p dir="ltr" className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {order.phone}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-100 p-4">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                <MapPin className="h-4 w-4 text-slate-400" />
                آدرس ارسال
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {order.province}، {order.city}
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-500">{order.address}</p>
              <p dir="ltr" className="mt-1.5 text-xs text-slate-400">
                کد پستی: {order.postalCode}
              </p>
              {order.note && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  یادداشت: {order.note}
                </p>
              )}
            </div>
          </div>

          {/* جدول اقلام */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60">
                  <th className="table-th">محصول</th>
                  <th className="table-th text-center">قیمت واحد</th>
                  <th className="table-th text-center">تعداد</th>
                  <th className="table-th text-end">مبلغ کل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="table-td whitespace-normal">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-12 w-12 flex-none rounded-lg border border-slate-100 object-cover"
                        />
                        <span className="font-medium text-slate-700">{item.title}</span>
                      </div>
                    </td>
                    <td className="table-td text-center">{formatPrice(item.price)}</td>
                    <td className="table-td text-center">{formatNumber(item.quantity)}</td>
                    <td className="table-td text-end font-bold text-slate-700">
                      {formatPrice(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* مبالغ */}
          <div className="mt-6 ms-auto max-w-xs space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">قیمت کالاها</span>
              <span className="font-medium text-slate-700">{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-rose-600">تخفیف</span>
                <span className="font-medium text-rose-600">{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-500">هزینه ارسال</span>
              <span className="font-medium text-slate-700">
                {order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
              <span className="font-bold text-slate-800">مبلغ نهایی</span>
              <span className="text-lg font-extrabold text-primary-700">{formatPrice(order.total)}</span>
            </div>
          </div>

          {/* پرداخت سفارش پرداخت‌نشده */}
          {order.status === "PENDING_PAYMENT" && order.userId === user.id && (
            <form action={retryPaymentAction.bind(null, order.id)} className="mt-8 print:hidden">
              <button
                type="submit"
                className="btn-primary w-full bg-emerald-600 hover:bg-emerald-700"
              >
                <CreditCard className="h-4 w-4" />
                پرداخت این سفارش
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
