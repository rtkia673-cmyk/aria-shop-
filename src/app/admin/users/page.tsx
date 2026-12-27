import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatDate, formatNumber } from "@/lib/format";
import UserActions from "@/components/admin/UserActions";

export const metadata = { title: "مدیریت کاربران" };

export default async function AdminUsersPage() {
  const current = await getCurrentUser();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { orders: true } } },
  });

  return (
    <div>
      <h1 className="mb-6 text-xl font-extrabold text-slate-800">مدیریت کاربران</h1>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-slate-100 bg-slate-50/60">
            <tr>
              <th className="table-th">کاربر</th>
              <th className="table-th">ایمیل</th>
              <th className="table-th">نقش</th>
              <th className="table-th">سفارش‌ها</th>
              <th className="table-th">تاریخ عضویت</th>
              <th className="table-th text-end">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="transition hover:bg-slate-50/60">
                <td className="table-td">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                      {user.firstName.trim().charAt(0)}
                    </span>
                    <span className="font-bold text-slate-700">
                      {user.firstName} {user.lastName}
                    </span>
                  </div>
                </td>
                <td dir="ltr" className="table-td text-start text-slate-500">
                  {user.email}
                </td>
                <td className="table-td">
                  <span
                    className={`badge ${
                      user.role === "ADMIN" ? "bg-violet-100 text-violet-700" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {user.role === "ADMIN" ? "مدیر" : "کاربر"}
                  </span>
                </td>
                <td className="table-td text-slate-500">{formatNumber(user._count.orders)}</td>
                <td className="table-td text-slate-500">{formatDate(user.createdAt)}</td>
                <td className="table-td">
                  <UserActions
                    userId={user.id}
                    role={user.role}
                    name={`${user.firstName} ${user.lastName}`}
                  />
                  {user.id === current?.id && (
                    <p className="mt-1 text-[11px] text-slate-400">(حساب خودتان)</p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
