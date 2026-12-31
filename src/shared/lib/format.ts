const SHANGHAI_DATETIME_FORMATTER = new Intl.DateTimeFormat("zh-CN", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23"
});

function toValidDate(value: Date | string | null | undefined) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function shanghaiParts(date: Date) {
  const parts = SHANGHAI_DATETIME_FORMATTER.formatToParts(date);
  const find = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    year: find("year"),
    month: find("month"),
    day: find("day"),
    hour: find("hour"),
    minute: find("minute"),
    second: find("second")
  };
}

export function formatDate(value: Date | string | null | undefined) {
  const date = toValidDate(value);
  if (!date) return "—";
  const parts = shanghaiParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function formatDateTime(value: Date | string | null | undefined) {
  const date = toValidDate(value);
  if (!date) return "—";
  const parts = shanghaiParts(date);
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

export function formatDateTimeSeconds(value: Date | string | null | undefined) {
  const date = toValidDate(value);
  if (!date) return "—";
  const parts = shanghaiParts(date);
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
}

export function formatDateInput(value: Date | string | null | undefined) {
  const date = toValidDate(value);
  if (!date) return "";
  const parts = shanghaiParts(date);
  return `${parts.year}-${parts.month}-${parts.day}`;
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
  long_term: "无到期日",
  valid: "有效",
  expiring_90: "90 天内到期",
  expiring_30: "30 天内到期",
  expired: "已过期"
};

export const supplierQualificationStatusLabels: Record<string, string> = {
  expired: "已过期",
  expiring: "即将到期",
  normal: "正常",
  none: "暂无资质"
};

export const roleLabels: Record<string, string> = {
  admin: "管理员",
  user: "普通用户"
};
