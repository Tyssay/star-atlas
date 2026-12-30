import { describe, expect, it } from "vitest";
import {
  buildListPageHref,
  clampPage,
  parseListPagination
} from "@/shared/lib/list-pagination";

describe("list pagination", () => {
  it("parses valid page and page size values", () => {
    expect(parseListPagination({ page: "2", pageSize: "10" })).toEqual({
      page: 2,
      pageSize: 10
    });
    expect(parseListPagination({ page: "3", pageSize: "50" })).toEqual({
      page: 3,
      pageSize: 50
    });
  });

  it("falls back to safe defaults for invalid values", () => {
    expect(parseListPagination({ page: "0", pageSize: "30" })).toEqual({
      page: 1,
      pageSize: 20
    });
    expect(parseListPagination({ page: "invalid" })).toEqual({
      page: 1,
      pageSize: 20
    });
  });

  it("omits default values from generated URLs", () => {
    expect(buildListPageHref("/categories", 1, 20)).toBe("/categories");
    expect(buildListPageHref("/categories", 1, 10)).toBe("/categories?pageSize=10");
    expect(buildListPageHref("/categories", 2, 50)).toBe(
      "/categories?page=2&pageSize=50"
    );
  });

  it("clamps pages to the valid range", () => {
    expect(clampPage(99, 5)).toBe(5);
    expect(clampPage(0, 5)).toBe(1);
    expect(clampPage(-3, 5)).toBe(1);
    expect(clampPage(3, 1)).toBe(1);
    expect(clampPage(Number.NaN, 5)).toBe(1);
  });
});
