import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Phone, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatNumber, formatPrice, shortOrderCode } from "@/lib/format";
import StatusBadge from "@/components/ui/StatusBadge";
import OrderStatusForm from "@/components/admin/OrderStatusForm";
import OrderTimeline from "@/components/orders/OrderTimeline";

export const metadata = { title: "جزئیات سفارش" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      items: true,
    },
  });

  if (!order) notFound();

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/orders"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-primary-700"
      >
        <ArrowLeft className="h-4 w-4" />
        بازگشت به سفارش‌ها
      </Link>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-6 py-5">
          <div>
            <h1 dir="ltr" className="text-lg font-extrabold text-slate-800">
              Order #{shortOrderCode(order.id)}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              ثبت‌شده در {formatDateTime(order.createdAt)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="px-6 py-6">
          {/* مراحل سفارش */}
          {order.status !== "CANCELLED" && (
            <div className="rounded-2xl border border-slate-100 bg-slate-50/60 px-4 py-6">
              <OrderTimeline status={order.status} paidAt={order.paidAt} createdAt={order.createdAt} />
            </div>
          )}
          {order.status === "CANCELLED" && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
              این سفارش لغو شده است.
              {order.paidAt && " (پس از پرداخت لغو شده و موجودی کالاها به انبار برگردانده شده است)"}
            </p>
          )}

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {/* اطلاعات خریدار و گیرنده */}
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-100 p-4">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                  <User className="h-4 w-4 text-slate-400" />
                  حساب کاربری خریدار
                </h3>
                <p className="mt-3 text-sm font-bold text-slate-700">
                  {order.user.firstName} {order.user.lastName}
                </p>
                <p dir="ltr" className="mt-1 text-start text-xs text-slate-400">
                  {order.user.email}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 p-4">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                  <Phone className="h-4 w-4 text-slate-400" />
                  گیرنده
                </h3>
                <p className="mt-3 text-sm text-slate-600">{order.recipientName}</p>
                <p dir="ltr" className="mt-1 text-start text-sm text-slate-500">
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
                <p dir="ltr" className="mt-1.5 text-start text-xs text-slate-400">
                  کد پستی: {order.postalCode}
                </p>
                {order.note && (
                  <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-700">
                    یادداشت مشتری: {order.note}
                  </p>
                )}
              </div>

              {/* تغییر وضعیت */}
              <div className="rounded-2xl border border-slate-100 p-4">
                <h3 className="text-sm font-bold text-slate-700">تغییر وضعیت سفارش</h3>
                {order.paidAt && (
                  <p className="mt-1 text-xs text-slate-400">
                    پرداخت در {formatDateTime(order.paidAt)} — شماره پیگیری:{" "}
                    <span dir="ltr">{order.paymentRef}</span>
                  </p>
                )}
                <div className="mt-3">
                  <OrderStatusForm orderId={order.id} currentStatus={order.status} />
                </div>
              </div>
            </div>

            {/* اقلام و مبالغ */}
            <div>
              <div className="overflow-x-auto rounded-2xl border border-slate-100">
                <table className="w-full min-w-[380px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60">
                      <th className="table-th">کالا</th>
                      <th className="table-th text-center">تعداد</th>
                      <th className="table-th text-end">مبلغ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td className="table-td whitespace-normal">
                          <div className="flex items-center gap-2.5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-10 w-10 flex-none rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <p className="line-clamp-1 font-medium text-slate-700">{item.title}</p>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                {formatPrice(item.price)} واحد
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="table-td text-center">{formatNumber(item.quantity)}</td>
                        <td className="table-td text-end font-bold">
                          {formatPrice(item.price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <dl className="mt-4 space-y-3 rounded-2xl border border-slate-100 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">قیمت کالاها</dt>
                  <dd className="font-medium">{formatPrice(order.subtotal)}</dd>
                </div>
                {order.discount > 0 && (
                  <div className="flex items-center justify-between">
                    <dt className="text-rose-600">تخفیف</dt>
                    <dd className="font-medium text-rose-600">{formatPrice(order.discount)}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <dt className="text-slate-500">ارسال</dt>
                  <dd className="font-medium">
                    {order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3">
                  <dt className="font-bold">مبلغ نهایی</dt>
                  <dd className="text-lg font-extrabold text-primary-700">{formatPrice(order.total)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
