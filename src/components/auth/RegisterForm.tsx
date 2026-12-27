"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { UserRoundPlus } from "lucide-react";
import { registerAction } from "@/actions/auth";
import SubmitButton from "@/components/ui/SubmitButton";
import type { AuthFormState } from "@/types";

/** فرم ثبت‌نام کاربر جدید */
export default function RegisterForm() {
  const [state, formAction] = useActionState<AuthFormState, FormData>(registerAction, {});
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="firstName" className="label">نام</label>
          <input id="firstName" name="firstName" type="text" required placeholder="علی" className="input" autoComplete="given-name" />
        </div>
        <div>
          <label htmlFor="lastName" className="label">نام خانوادگی</label>
          <input id="lastName" name="lastName" type="text" required placeholder="رضایی" className="input" autoComplete="family-name" />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="label">ایمیل</label>
        <input id="email" name="email" type="email" dir="ltr" required placeholder="you@example.com" className="input text-start" autoComplete="email" />
      </div>

      <div>
        <label htmlFor="password" className="label">رمز عبور</label>
        <input
          id="password"
          name="password"
          type="password"
          dir="ltr"
          required
          placeholder="حداقل ۸ کاراکتر شامل حرف و عدد"
          className="input text-start"
          autoComplete="new-password"
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="label">تکرار رمز عبور</label>
        <input id="confirmPassword" name="confirmPassword" type="password" dir="ltr" required placeholder="••••••••" className="input text-start" autoComplete="new-password" />
      </div>

      {state.error && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{state.error}</p>
      )}

      <SubmitButton pendingText="در حال ایجاد حساب...">
        <>
          <UserRoundPlus className="h-4 w-4" />
          ثبت‌نام
        </>
      </SubmitButton>
    </form>
  );
}
