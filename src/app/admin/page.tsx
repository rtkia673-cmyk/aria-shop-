import Link from "next/link";
import {
  AlertTriangle,
  Banknote,
  LayoutDashboard,
  Package,
  Plus,
  ShoppingCart,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatNumber, formatPrice, shortOrderCode } from "@/lib/format";
import StatCard from "@/components/admin/StatCard";
import StatusBadge from "@/components/ui/StatusBadge";

export default async function AdminDashboardPage() {
  const [usersCount, productsCount, ordersCount, salesAgg, recentOrders, lowStock, pendingCount] =
    await Promise.all([
      prisma.user.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        where: { paidAt: { not: null }, status: { not: "CANCELLED" } },
        _sum: { total: true },
      }),
      prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { firstName: true, lastName: true } } },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        take: 5,
        select: { id: true, title: true, stock: true, image: true },
      }),
      prisma.order.count({ where: { status: "PENDING_PAYMENT" } }),
    ]);

  const totalSales = salesAgg._sum.total ?? 0;

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-600 text-white">
          <LayoutDashboard className="h-5 w-5" />
        </span>
        <h1 className="text-xl font-extrabold text-slate-800">داشبورد</h1>
      </div>

      {/* کارت‌های آماری */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="مجموع فروش"
          value={formatPrice(totalSales)}
          hint="سفارش‌های پرداخت‌شده"
          icon={Banknote}
          tone="emerald"
        />
        <StatCard title="تعداد سفارش‌ها" value={formatNumber(ordersCount)} hint={`${formatNumber(pendingCount)} سفارش در انتظار پرداخت`} icon={ShoppingCart} />
        <StatCard title="تعداد محصولات" value={formatNumber(productsCount)} icon={Package} tone="amber" />
        <StatCard title="تعداد کاربران" value={formatNumber(usersCount)} icon={Users} tone="rose" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* سفارش‌های اخیر */}
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="text-sm font-extrabold text-slate-800">سفارش‌های اخیر</h2>
            <Link href="/admin/orders" className="text-xs font-bold text-primary-700 hover:underline">
              مشاهده همه
            </Link>
          </div>
          <div className="overflow-x-auto">
            {recentOrders.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-slate-400">هنوز سفارشی ثبت نشده است.</p>
            ) : (
              <table className="w-full min-w-[560px]">
                <thead className="border-y border-slate-100 bg-slate-50/60">
                  <tr>
                    <th className="table-th">شماره</th>
                    <th className="table-th">مشتری</th>
                    <th className="table-th">تاریخ</th>
                    <th className="table-th">مبلغ</th>
                    <th className="table-th">وضعیت</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="transition hover:bg-slate-50/60">
                      <td className="table-td">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          dir="ltr"
                          className="font-bold text-primary-700 hover:underline"
                        >
                          #{shortOrderCode(order.id)}
                        </Link>
                      </td>
                      <td className="table-td">
                        {order.user.firstName} {order.user.lastName}
                      </td>
                      <td className="table-td text-slate-500">{formatDateTime(order.createdAt)}</td>
                      <td className="table-td font-bold">{formatPrice(order.total)}</td>
                      <td className="table-td">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* موجودی کم */}
        <div className="card p-5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            هشدار موجودی
          </h2>
          <p className="mt-1 text-xs text-slate-400">محصولاتی که موجودی آن‌ها ۵ عدد یا کمتر است</p>

          <div className="mt-4 space-y-3">
            {lowStock.length === 0 && (
              <p className="text-sm text-slate-400">موجودی همه محصولات در وضعیت خوبی است.</p>
            )}
            {lowStock.map((product) => (
              <div key={product.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.title}
                  className="h-11 w-11 flex-none rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-xs font-bold text-slate-700">{product.title}</p>
                  <p
                    className={`mt-1 text-[11px] font-bold ${
                      product.stock === 0 ? "text-rose-600" : "text-amber-600"
                    }`}
                  >
                    {product.stock === 0 ? "ناموجود" : `${formatNumber(product.stock)} عدد باقی مانده`}
                  </p>
                </div>
                <Link
                  href={`/admin/products/${product.id}/edit`}
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-primary-50 text-primary-700 transition hover:bg-primary-100"
                  title="ویرایش و شارژ موجودی"
                >
                  <Plus className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
