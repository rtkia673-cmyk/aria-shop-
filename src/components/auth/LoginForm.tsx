"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { loginAction } from "@/actions/auth";
import SubmitButton from "@/components/ui/SubmitButton";
import type { AuthFormState } from "@/types";

/** فرم ورود کاربر */
export default function LoginForm() {
  const [state, formAction] = useActionState<AuthFormState, FormData>(loginAction, {});
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <div>
        <label htmlFor="email" className="label">ایمیل</label>
        <input
          id="email"
          name="email"
          type="email"
          dir="ltr"
          required
          placeholder="you@example.com"
          className="input text-start"
          autoComplete="email"
        />
      </div>

      <div>
        <label htmlFor="password" className="label">رمز عبور</label>
        <input
          id="password"
          name="password"
          type="password"
          dir="ltr"
          required
          placeholder="••••••••"
          className="input text-start"
          autoComplete="current-password"
        />
      </div>

      {state.error && (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">{state.error}</p>
      )}

      <SubmitButton pendingText="در حال بررسی...">
        <>
          <LogIn className="h-4 w-4" />
          ورود به حساب
        </>
      </SubmitButton>
    </form>
  );
}
