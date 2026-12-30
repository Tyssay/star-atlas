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
    <div className="mb-7 flex flex-wrap items-end justify-between gap-5 border-b border-slate-200 pb-5">
      <div className="min-w-0">
        <h1 className="page-title">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p> : null}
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
            className={`h-3.5 w-3.5 ${star <= rating ? "fill-star text-star" : "text-slate-300"}`}
            strokeWidth={1.7}
          />
        ))}
      </span>
      {compact ? null : <span className="text-xs font-semibold text-slate-700">{value.label}</span>}
    </span>
  );
}

const statusClasses: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  suspended: "bg-amber-50 text-amber-700 border-amber-200",
  inactive: "bg-slate-100 text-slate-600 border-slate-200",
  blacklisted: "bg-red-50 text-red-700 border-red-200",
  low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  high: "bg-red-50 text-red-700 border-red-200"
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
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-[11px] font-semibold ${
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
  action
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-56 flex-col items-start justify-center px-6 py-12">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-500">
        <Inbox className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
      </div>
      <h3 className="font-display text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">{description}</p>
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
