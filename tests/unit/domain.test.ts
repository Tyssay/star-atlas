import { describe, expect, it } from "vitest";
import {
  canWrite,
  describeChanges,
  generateSupplierCode,
  isValidRating,
  qualificationRemainingDays,
  qualificationStatus,
  starText,
  summarizeSupplierQualifications
} from "@/shared/lib/domain";

describe("qualificationStatus", () => {
  const reference = new Date("2026-12-29T00:00:00.000Z");
  const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

  it("无到期日视为无到期日", () => {
    expect(qualificationStatus(null, reference)).toBe("long_term");
    expect(qualificationStatus(undefined, reference)).toBe("long_term");
  });

  it("到期日在参考日期之前为已过期", () => {
    expect(qualificationStatus(day("2026-12-28"), reference)).toBe("expired");
  });

  it("30 天内（含当天）为 expiring_30", () => {
    expect(qualificationStatus(day("2026-12-29"), reference)).toBe("expiring_30");
    expect(qualificationStatus(day("2027-01-28"), reference)).toBe("expiring_30");
  });

  it("31 至 90 天为 expiring_90", () => {
    expect(qualificationStatus(day("2027-01-29"), reference)).toBe("expiring_90");
    expect(qualificationStatus(day("2027-03-29"), reference)).toBe("expiring_90");
  });

  it("超过 90 天为有效", () => {
    expect(qualificationStatus(day("2027-03-30"), reference)).toBe("valid");
  });

  it("接受 ISO 字符串", () => {
    expect(qualificationStatus("2026-12-01T00:00:00.000Z", reference)).toBe("expired");
  });
});

describe("qualificationRemainingDays", () => {
  const reference = new Date("2026-12-29T00:00:00.000Z");
  const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

  it("无到期日返回 null", () => {
    expect(qualificationRemainingDays(null, reference)).toBeNull();
    expect(qualificationRemainingDays(undefined, reference)).toBeNull();
  });

  it("按日历日计算剩余天数", () => {
    expect(qualificationRemainingDays(day("2026-12-28"), reference)).toBe(-1);
    expect(qualificationRemainingDays(day("2026-12-29"), reference)).toBe(0);
    expect(qualificationRemainingDays(day("2027-01-28"), reference)).toBe(30);
    expect(qualificationRemainingDays(day("2027-03-29"), reference)).toBe(90);
  });

  it("接受 ISO 字符串参考日期", () => {
    expect(qualificationRemainingDays("2027-01-10T00:00:00.000Z", "2026-12-29")).toBe(12);
  });
});

describe("summarizeSupplierQualifications", () => {
  const reference = new Date("2026-12-29T00:00:00.000Z");
  const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

  it("无资质记录为暂无资质", () => {
    expect(summarizeSupplierQualifications([], reference)).toEqual({
      status: "none",
      total: 0,
      expiredCount: 0,
      expiringCount: 0,
      expiring30Count: 0
    });
  });

  it("无到期日与超过 90 天的资质都计入正常", () => {
    const summary = summarizeSupplierQualifications(
      [{ expiresAt: null }, { expiresAt: day("2027-03-30") }],
      reference
    );
    expect(summary).toEqual({
      status: "normal",
      total: 2,
      expiredCount: 0,
      expiringCount: 0,
      expiring30Count: 0
    });
  });

  it("存在已过期资质时优先显示已过期", () => {
    const summary = summarizeSupplierQualifications(
      [
        { expiresAt: day("2026-12-28") },
        { expiresAt: day("2027-01-10") },
        { expiresAt: day("2028-01-01") }
      ],
      reference
    );
    expect(summary).toEqual({
      status: "expired",
      total: 3,
      expiredCount: 1,
      expiringCount: 1,
      expiring30Count: 1
    });
  });

  it("无过期但有 90 天内到期资质时为即将到期", () => {
    const summary = summarizeSupplierQualifications(
      [
        { expiresAt: day("2027-01-28") },
        { expiresAt: day("2027-03-29") },
        { expiresAt: day("2027-03-30") }
      ],
      reference
    );
    expect(summary).toEqual({
      status: "expiring",
      total: 3,
      expiredCount: 0,
      expiringCount: 2,
      expiring30Count: 1
    });
  });

  it("接受 ISO 字符串到期日", () => {
    const summary = summarizeSupplierQualifications(
      [{ expiresAt: "2027-01-10T00:00:00.000Z" }],
      reference
    );
    expect(summary.status).toBe("expiring");
    expect(summary.expiring30Count).toBe(1);
  });
});

describe("isValidRating", () => {
  it("只接受 1～5 的整数", () => {
    for (const value of [1, 2, 3, 4, 5]) expect(isValidRating(value)).toBe(true);
    for (const value of [0, 6, -1, 2.5, "3", null, undefined]) {
      expect(isValidRating(value)).toBe(false);
    }
  });
});

describe("generateSupplierCode", () => {
  it("按六位补零生成编号", () => {
    expect(generateSupplierCode(1)).toBe("SUP-000001");
    expect(generateSupplierCode(100)).toBe("SUP-000100");
    expect(generateSupplierCode(1234567)).toBe("SUP-1234567");
  });
});

describe("canWrite", () => {
  it("仅管理员可写", () => {
    expect(canWrite("admin")).toBe(true);
    expect(canWrite("user")).toBe(false);
    expect(canWrite(null)).toBe(false);
    expect(canWrite(undefined)).toBe(false);
  });
});

describe("starText", () => {
  it("展示五星与未评级", () => {
    expect(starText(0)).toEqual({ symbols: "☆☆☆☆☆", label: "未评级" });
    expect(starText(5)).toEqual({ symbols: "★★★★★", label: "5 星" });
    expect(starText(4)).toEqual({ symbols: "★★★★☆", label: "4 星" });
  });
});

describe("describeChanges", () => {
  it("只保留发生变化的字段", () => {
    const changes = describeChanges(
      { name: "旧名称", status: "active", city: null },
      { name: "新名称", status: "active", city: "上海" },
      ["name", "status", "city"]
    );
    expect(changes).toEqual({
      name: { before: "旧名称", after: "新名称" },
      city: { before: null, after: "上海" }
    });
  });
});
