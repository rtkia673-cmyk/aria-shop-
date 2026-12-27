"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDownUp, Loader2, Trash2 } from "lucide-react";
import { updateUserRoleAction, deleteUserAction } from "@/actions/admin/users";
import type { Role } from "@prisma/client";

/** عملیات روی هر کاربر: تغییر نقش و حذف */
export default function UserActions({
  userId,
  role,
  name,
}: {
  userId: string;
  role: Role;
  name: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<{ success: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.success) {
        setError(result.error ?? "عملیات ناموفق بود");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => run(() => updateUserRoleAction(userId, role === "ADMIN" ? "USER" : "ADMIN"))}
          disabled={pending}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-600 transition hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 disabled:opacity-50"
          title={role === "ADMIN" ? "تنزل به کاربر عادی" : "ارتقا به مدیر"}
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ArrowDownUp className="h-3.5 w-3.5" />}
          {role === "ADMIN" ? "تنزل به کاربر" : "ارتقا به مدیر"}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!window.confirm(`حساب «${name}» و همه سفارش‌های او حذف شود؟`)) return;
            run(() => deleteUserAction(userId));
          }}
          disabled={pending}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 disabled:opacity-50"
          title="حذف کاربر"
        >
          {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        </button>
      </div>
      {error && <p className="text-[11px] text-rose-600">{error}</p>}
    </div>
  );
}
