const SHANGHAI_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit"
});

const SHANGHAI_DATETIME_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false
});

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : SHANGHAI_FORMATTER.format(date);
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : SHANGHAI_DATETIME_FORMATTER.format(date);
}

export function formatDateInput(value: Date | string | null | undefined) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export const statusLabels: Record<string, string> = {
  active: "正常合作",
  suspended: "暂停合作",
  inactive: "已停用",
  blacklisted: "黑名单"
};

export const riskLabels: Record<string, string> = {
  low: "低风险",
  medium: "中风险",
  high: "高风险"
};

export const qualificationStatusLabels: Record<string, string> = {
  long_term: "长期有效",
  valid: "有效",
  expiring_90: "90 天内到期",
  expiring_30: "30 天内到期",
  expired: "已过期"
};

export const roleLabels: Record<string, string> = {
  admin: "管理员",
  user: "普通用户"
};
