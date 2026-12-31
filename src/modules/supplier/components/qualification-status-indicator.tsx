import type { SupplierQualificationStatus, SupplierQualificationSummary } from "@/shared/lib/domain";
import { qualificationRemainingDays } from "@/shared/lib/domain";

const supplierQualificationStyles: Record<
  SupplierQualificationStatus,
  { dot: string; text: string }
> = {
  expired: { dot: "bg-red-500", text: "text-red-700 dark:text-red-300" },
  expiring: { dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-300" },
  normal: { dot: "bg-emerald-500", text: "text-slate-600" },
  none: { dot: "bg-slate-300", text: "text-slate-400" }
};

function supplierQualificationLabel(summary: SupplierQualificationSummary) {
  if (summary.status === "expired") return `已过期 ${summary.expiredCount} 项`;
  if (summary.status === "expiring") return `即将到期 ${summary.expiringCount} 项`;
  if (summary.status === "normal") return `正常 ${summary.total} 项`;
  return "暂无资质";
}

export function SupplierQualificationIndicator({
  summary,
  className = ""
}: {
  summary: SupplierQualificationSummary;
  className?: string;
}) {
  const style = supplierQualificationStyles[summary.status];
  return (
    <span
      className={`inline-flex min-w-[104px] items-center gap-1.5 whitespace-nowrap text-xs font-medium ${style.text} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
      {supplierQualificationLabel(summary)}
    </span>
  );
}

function recordPresentation(remainingDays: number | null) {
  if (remainingDays === null) {
    return { label: "无到期日", dot: "bg-slate-300", text: "text-slate-500" };
  }
  if (remainingDays < 0) {
    return {
      label: `已过期 ${Math.abs(remainingDays)} 天`,
      dot: "bg-red-500",
      text: "text-red-700 dark:text-red-300"
    };
  }
  if (remainingDays === 0) {
    return {
      label: "今天到期",
      dot: "bg-orange-500",
      text: "text-orange-700 dark:text-orange-300"
    };
  }
  if (remainingDays <= 30) {
    return {
      label: `还剩 ${remainingDays} 天`,
      dot: "bg-orange-500",
      text: "text-orange-700 dark:text-orange-300"
    };
  }
  if (remainingDays <= 90) {
    return {
      label: `还剩 ${remainingDays} 天`,
      dot: "bg-amber-500",
      text: "text-amber-700 dark:text-amber-300"
    };
  }
  return { label: "有效", dot: "bg-emerald-500", text: "text-slate-600" };
}

export function QualificationRecordIndicator({
  expiresAt,
  referenceDate,
  className = ""
}: {
  expiresAt: Date | string | null | undefined;
  referenceDate: Date | string;
  className?: string;
}) {
  const presentation = recordPresentation(qualificationRemainingDays(expiresAt, referenceDate));
  return (
    <span
      className={`inline-flex min-w-[104px] items-center gap-1.5 whitespace-nowrap text-xs font-medium ${presentation.text} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${presentation.dot}`} aria-hidden="true" />
      {presentation.label}
    </span>
  );
}
