import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ADMIN_PER_PAGE, ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime, formatNumber, formatPrice, shortOrderCode } from "@/lib/format";
import type { OrderStatus } from "@prisma/client";
import Pagination from "@/components/ui/Pagination";
import StatusBadge from "@/components/ui/StatusBadge";

export const metadata = { title: "مدیریت سفارش‌ها" };

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const statusParam = one(sp.status);
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const status = (ORDER_STATUS_LABELS as Record<string, string>)[statusParam]
    ? (statusParam as OrderStatus)
    : null;

  const where = status ? { status } : {};

  const [orders, total, statusCounts] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { user: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PER_PAGE,
      take: ADMIN_PER_PAGE,
    }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / ADMIN_PER_PAGE));
  const countsByStatus = Object.fromEntries(
    statusCounts.map((row) => [row.status, row._count._all])
  );

  return (
    <div>
      <h1 className="text-xl font-extrabold text-slate-800">مدیریت سفارش‌ها</h1>

      {/* فیلتر وضعیت */}
      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href="/admin/orders"
          className={`badge border px-4 py-2 text-sm transition ${
            !status
              ? "border-primary-600 bg-primary-600 text-white"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          همه ({formatNumber(total)})
        </Link>
        {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((key) => (
          <Link
            key={key}
            href={`/admin/orders?status=${key}`}
            className={`badge border px-4 py-2 text-sm transition ${
              status === key
                ? "border-primary-600 bg-primary-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {ORDER_STATUS_LABELS[key]} ({formatNumber(countsByStatus[key] ?? 0)})
          </Link>
        ))}
      </div>

      {/* جدول */}
      <div className="card mt-5 overflow-x-auto">
        <table className="w-full min-w-[680px]">
          <thead className="border-b border-slate-100 bg-slate-50/60">
            <tr>
              <th className="table-th">شماره</th>
              <th className="table-th">مشتری</th>
              <th className="table-th">تاریخ ثبت</th>
              <th className="table-th">مبلغ</th>
              <th className="table-th">وضعیت</th>
              <th className="table-th text-end">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">
                  سفارشی با این وضعیت یافت نشد.
                </td>
              </tr>
            )}
            {orders.map((order) => (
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
                <td className="table-td font-bold text-slate-700">
                  {order.recipientName}
                  <span className="mt-0.5 block text-[11px] font-normal text-slate-400">
                    {order.user.firstName} {order.user.lastName}
                  </span>
                </td>
                <td className="table-td text-slate-500">{formatDateTime(order.createdAt)}</td>
                <td className="table-td font-bold">{formatPrice(order.total)}</td>
                <td className="table-td">
                  <StatusBadge status={order.status} />
                </td>
                <td className="table-td text-end">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700"
                  >
                    جزئیات
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        searchParams={{ status: status ?? undefined }}
        basePath="/admin/orders"
      />
    </div>
  );
}
