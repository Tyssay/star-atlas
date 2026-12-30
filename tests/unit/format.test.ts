import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateInput,
  formatDateTime,
  formatDateTimeSeconds
} from "@/shared/lib/format";

describe("formatDateTime", () => {
  it("按北京时间输出到分钟", () => {
    expect(formatDateTime("2026-12-28T09:43:00.000Z")).toBe("2026-12-28 17:43");
  });

  it("跨 UTC 日期边界时按北京时间归入次日", () => {
    expect(formatDateTime(new Date("2026-12-28T16:30:00.000Z"))).toBe(
      "2026-12-29 00:30"
    );
  });

  it("空值和无效值显示占位符", () => {
    expect(formatDateTime(null)).toBe("—");
    expect(formatDateTime("not-a-date")).toBe("—");
  });
});

describe("formatDate", () => {
  it("输出连字符日期", () => {
    expect(formatDate("2026-12-28T09:43:00.000Z")).toBe("2026-12-28");
    expect(formatDateInput("2026-12-28T16:30:00.000Z")).toBe("2026-12-29");
  });
});

describe("formatDateTimeSeconds", () => {
  it("按北京时间输出到秒", () => {
    expect(formatDateTimeSeconds("2026-12-28T09:43:21.000Z")).toBe("2026-12-28 17:43:21");
  });

  it("跨 UTC 日期边界时按北京时间归入次日", () => {
    expect(formatDateTimeSeconds("2026-12-28T16:30:05.000Z")).toBe("2026-12-29 00:30:05");
  });
});
