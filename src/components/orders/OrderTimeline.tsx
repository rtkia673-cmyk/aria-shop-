import type { OrderStatus } from "@prisma/client";
import { Check } from "lucide-react";
import { formatDateTime } from "@/lib/format";

/** نوار مراحل وضعیت سفارش */
export default function OrderTimeline({
  status,
  paidAt,
  createdAt,
}: {
  status: OrderStatus;
  paidAt: Date | null;
  createdAt: Date;
}) {
  const steps = [
    { label: "ثبت سفارش", done: true, date: createdAt },
    {
      label: "پرداخت",
      done: Boolean(paidAt) && status !== "CANCELLED",
      date: paidAt,
    },
    {
      label: "در حال پردازش",
      done: ["PROCESSING", "SHIPPED", "DELIVERED"].includes(status),
      date: null as Date | null,
    },
    {
      label: "ارسال شد",
      done: ["SHIPPED", "DELIVERED"].includes(status),
      date: null as Date | null,
    },
    { label: "تحویل شد", done: status === "DELIVERED", date: null as Date | null },
  ];

  return (
    <div className="flex items-center">
      {steps.map((step, index) => (
        <div key={step.label} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-2">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                step.done
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-slate-200 bg-white text-slate-300"
              }`}
            >
              {step.done ? <Check className="h-4 w-4" /> : index + 1}
            </span>
            <span
              className={`whitespace-nowrap text-[11px] font-medium sm:text-xs ${
                step.done ? "text-emerald-600" : "text-slate-400"
              }`}
            >
              {step.label}
            </span>
            {step.date && (
              <span className="text-[10px] text-slate-400">{formatDateTime(step.date)}</span>
            )}
          </div>
          {index < steps.length - 1 && (
            <span
              className={`mx-1 mb-5 h-0.5 flex-1 rounded-full sm:mx-2 ${
                step.done ? "bg-emerald-400" : "bg-slate-200"
              }`}
              aria-hidden
            />
          )}
        </div>
      ))}
    </div>
  );
}
