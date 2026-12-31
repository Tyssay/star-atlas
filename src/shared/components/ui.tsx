import type { ReactNode } from "react";
import { Inbox, Star } from "lucide-react";
import { starText } from "@/shared/lib/domain";

export function PageHeader({
  title,
  description,
  actions
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-4 flex shrink-0 flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3 sm:mb-6 sm:gap-4 sm:pb-4">
      <div className="min-w-0">
        <h1 className="page-title">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-[13px] leading-5 text-slate-500">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function StarRating({ rating, compact = false }: { rating: number; compact?: boolean }) {
  const value = starText(rating);
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap" aria-label={value.label}>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-slate-300"
            }`}
            strokeWidth={1.7}
          />
        ))}
      </span>
      {compact ? null : <span className="text-xs font-medium text-slate-600">{value.label}</span>}
    </span>
  );
}

const statusClasses: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
  suspended: "bg-amber-50 text-amber-700 border-amber-200 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
  inactive: "bg-slate-100 text-slate-600 border-slate-200",
  blacklisted: "bg-red-50 text-red-700 border-red-200 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300",
  low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
  medium: "bg-amber-50 text-amber-700 border-amber-200 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
  high: "bg-red-50 text-red-700 border-red-200 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300"
};

export function Badge({
  children,
  tone = "neutral"
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium leading-4 ${
        statusClasses[tone] ?? "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
        {icon ?? <Inbox className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
      </div>
      <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-[13px] leading-5 text-slate-500">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Field({
  label,
  error,
  children,
  className = ""
}: {
  label: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="label">{label}</span>
      {children}
      {error ? <span className="field-error" role="alert">{error}</span> : null}
    </label>
  );
}
