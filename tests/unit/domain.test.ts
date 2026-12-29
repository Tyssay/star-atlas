import { describe, expect, it } from "vitest";
import {
  canWrite,
  describeChanges,
  generateSupplierCode,
  isValidRating,
  qualificationStatus,
  starText
} from "@/shared/lib/domain";

describe("qualificationStatus", () => {
  const reference = new Date("2026-12-29T00:00:00.000Z");
  const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

  it("无到期日视为长期有效", () => {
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
