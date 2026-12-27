import Link from "next/link";
import { ArrowLeft, CreditCard } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatNumber, formatPrice, shortOrderCode } from "@/lib/format";
import { retryPaymentAction } from "@/actions/orders";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { PackageSearch } from "lucide-react";

export const metadata = { title: "سفارش‌های من" };

export default async function OrdersPage() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  if (orders.length === 0) {
    return (
      <div className="container py-12">
        <EmptyState
          icon={PackageSearch}
          title="هنوز سفارشی ثبت نکرده‌اید"
          description="با اولین خرید، سفارش‌های شما اینجا نمایش داده می‌شوند."
        >
          <Link href="/products" className="btn-primary mt-2">
            شروع خرید
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <h1 className="mb-6 text-xl font-extrabold text-slate-800">سفارش‌های من</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span dir="ltr" className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">
                  #{shortOrderCode(order.id)}
                </span>
                <StatusBadge status={order.status} />
                <span className="text-xs text-slate-400">{formatDateTime(order.createdAt)}</span>
              </div>
              <span className="text-sm font-extrabold text-slate-800">
                {formatPrice(order.total)}
              </span>
            </div>

            {/* تصاویر اقلام */}
            <div className="mt-4 flex items-center gap-2">
              {order.items.slice(0, 6).map((item) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={item.id}
                  src={item.image}
                  alt={item.title}
                  title={item.title}
                  className="h-14 w-14 rounded-xl border border-slate-100 object-cover"
                />
              ))}
              {order.items.length > 6 && (
                <span className="text-xs text-slate-400">
                  +{formatNumber(order.items.length - 6)} مورد دیگر
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <Link
                href={`/orders/${order.id}`}
                className="flex items-center gap-1.5 text-sm font-bold text-primary-700 transition hover:text-primary-800"
              >
                مشاهده فاکتور
                <ArrowLeft className="h-4 w-4" />
              </Link>
              {order.status === "PENDING_PAYMENT" && (
                <form action={retryPaymentAction.bind(null, order.id)}>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    <CreditCard className="h-4 w-4" />
                    پرداخت سفارش
                  </button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
