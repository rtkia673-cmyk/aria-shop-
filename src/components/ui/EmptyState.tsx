import type { LucideIcon } from "lucide-react";

/** حالت خالی (سبد خالی، بدون سفارش، بدون نتیجه ...) */
export default function EmptyState({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <Icon className="h-8 w-8 text-slate-400" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-bold text-slate-700">{title}</h3>
      {description && <p className="max-w-sm text-sm leading-6 text-slate-500">{description}</p>}
      {children}
    </div>
  );
}
