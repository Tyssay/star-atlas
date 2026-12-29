import { describe, expect, it } from "vitest";
import { createRatingSchema } from "@/modules/rating/schemas/rating";
import { createSupplierSchema, supplierQuerySchema } from "@/modules/supplier/schemas/supplier";
import { createUserSchema } from "@/modules/user/schemas/user";
import { getReferenceDate } from "@/shared/lib/env";

describe("createRatingSchema", () => {
  it("接受 1～5 的整数与说明", () => {
    expect(createRatingSchema.parse({ rating: "4", comment: "交付稳定" })).toEqual({
      rating: 4,
      comment: "交付稳定"
    });
  });

  it.each([
    { rating: 0, comment: "说明" },
    { rating: 6, comment: "说明" },
    { rating: 2.5, comment: "说明" },
    { rating: 4, comment: "   " }
  ])("拒绝非法输入 %o", (input) => {
    expect(createRatingSchema.safeParse(input).success).toBe(false);
  });
});

describe("createSupplierSchema", () => {
  it("要求供应商名称，默认状态与风险", () => {
    const parsed = createSupplierSchema.parse({ name: "测试供应商" });
    expect(parsed.status).toBe("active");
    expect(parsed.riskLevel).toBe("low");
    expect(parsed.country).toBe("中国");
  });

  it("主营分类必须包含在已选分类中", () => {
    const result = createSupplierSchema.safeParse({
      name: "测试供应商",
      categoryIds: [1, 2],
      primaryCategoryId: 3
    });
    expect(result.success).toBe(false);
  });

  it("允许主营分类属于已选分类", () => {
    const result = createSupplierSchema.safeParse({
      name: "测试供应商",
      categoryIds: [1, 2],
      primaryCategoryId: 2
    });
    expect(result.success).toBe(true);
  });
});

describe("supplierQuerySchema", () => {
  it("提供默认分页与排序", () => {
    const query = supplierQuerySchema.parse({});
    expect(query.page).toBe(1);
    expect(query.pageSize).toBe(20);
    expect(query.sortBy).toBe("updated_at");
    expect(query.sortOrder).toBe("desc");
  });

  it("拒绝不支持的每页条数", () => {
    expect(supplierQuerySchema.safeParse({ pageSize: "15" }).success).toBe(false);
  });
});

describe("createUserSchema", () => {
  it("拒绝过短密码和非法用户名", () => {
    expect(
      createUserSchema.safeParse({ username: "alice", displayName: "Alice", password: "short" }).success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ username: "a b", displayName: "Alice", password: "long-enough-password" }).success
    ).toBe(false);
  });
});

describe("getReferenceDate", () => {
  it("读取 REFERENCE_DATE 环境变量", () => {
    const previous = process.env.REFERENCE_DATE;
    process.env.REFERENCE_DATE = "2026-12-29";
    try {
      expect(getReferenceDate().toISOString()).toBe("2026-12-29T00:00:00.000Z");
    } finally {
      if (previous === undefined) delete process.env.REFERENCE_DATE;
      else process.env.REFERENCE_DATE = previous;
    }
  });
});
