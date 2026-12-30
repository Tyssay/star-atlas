import type { QualificationStatus } from "@/shared/lib/domain";
import { qualificationStatusLabels } from "@/shared/lib/format";

const qualificationStyles: Record<
  QualificationStatus | "none",
  { dot: string; text: string }
> = {
  long_term: { dot: "bg-brand-500", text: "text-slate-600" },
  valid: { dot: "bg-emerald-500", text: "text-slate-600" },
  expiring_90: { dot: "bg-amber-400", text: "text-slate-600" },
  expiring_30: { dot: "bg-orange-500", text: "text-slate-600" },
  expired: { dot: "bg-red-500", text: "text-red-700 dark:text-red-300" },
  none: { dot: "bg-slate-300", text: "text-slate-400" }
};

export function QualificationStatusIndicator({
  status,
  className = ""
}: {
  status: QualificationStatus | "none";
  className?: string;
}) {
  const style = qualificationStyles[status];
  const label = status === "none" ? "暂无资质" : qualificationStatusLabels[status];
  return (
    <span
      className={`inline-flex min-w-[104px] items-center gap-1.5 whitespace-nowrap text-xs font-medium ${style.text} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}
