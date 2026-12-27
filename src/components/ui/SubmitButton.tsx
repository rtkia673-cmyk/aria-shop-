"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

/** دکمه ارسال فرم با وضعیت Pending */
export default function SubmitButton({
  children,
  className = "btn-primary w-full",
  pendingText = "لطفاً صبر کنید...",
}: {
  children: React.ReactNode;
  className?: string;
  pendingText?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
