import { describe, expect, it } from "vitest";
import { loginCredentialsSchema } from "@/modules/auth/schemas/login";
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
    expect(query.view).toBe("table");
  });

  it("拒绝不支持的每页条数", () => {
    expect(supplierQuerySchema.safeParse({ pageSize: "15" }).success).toBe(false);
  });

  it("支持每页 10 条", () => {
    expect(supplierQuerySchema.parse({ pageSize: "10" }).pageSize).toBe(10);
  });

  it("支持表格与卡片两种列表展示方式", () => {
    expect(supplierQuerySchema.parse({ view: "card" }).view).toBe("card");
    expect(supplierQuerySchema.safeParse({ view: "grid" }).success).toBe(false);
  });

  it("接受供应商级资质状态并拒绝旧的单条状态值", () => {
    for (const value of ["expired", "expiring", "normal", "none"]) {
      expect(supplierQuerySchema.parse({ qualificationStatus: value }).qualificationStatus).toBe(
        value
      );
    }
    for (const value of ["long_term", "valid", "expiring_30", "expiring_90"]) {
      expect(supplierQuerySchema.safeParse({ qualificationStatus: value }).success).toBe(false);
    }
  });

  it("忽略表单提交的空筛选参数并保留关键词", () => {
    const query = supplierQuerySchema.parse({
      search: " 上海 ",
      status: "",
      rating: "",
      risk: "",
      categoryId: "",
      qualificationStatus: ""
    });
    expect(query.search).toBe("上海");
    expect(query.status).toBeUndefined();
    expect(query.rating).toBeUndefined();
    expect(query.risk).toBeUndefined();
    expect(query.categoryId).toBeUndefined();
    expect(query.qualificationStatus).toBeUndefined();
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

describe("loginCredentialsSchema", () => {
  it("清理用户名首尾空格并保留密码原值", () => {
    expect(loginCredentialsSchema.parse({ username: "  admin  ", password: " secret " })).toEqual({
      username: "admin",
      password: " secret "
    });
  });

  it("分别返回用户名与密码的明确提示", () => {
    const result = loginCredentialsSchema.safeParse({ username: "   ", password: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toEqual(["请输入用户名", "请输入密码"]);
    }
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
