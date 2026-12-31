import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import { createImportTemplate, readImportRows } from "@/modules/import-export/server/import-service";

describe("createImportTemplate", () => {
  it("首张工作表使用中文列名，并附带字段说明工作表", () => {
    const workbook = XLSX.read(createImportTemplate(), { type: "buffer" });

    expect(workbook.SheetNames).toEqual(["供应商导入模板", "字段说明"]);

    const headers = XLSX.utils
      .sheet_to_json<string[]>(workbook.Sheets["供应商导入模板"], { header: 1 })[0];
    expect(headers).toContain("供应商编号");
    expect(headers).toContain("统一社会信用代码");
    expect(headers.some((header) => /^[a-z_]+$/.test(header))).toBe(false);

    const guide = XLSX.utils.sheet_to_json<string[]>(workbook.Sheets["字段说明"], { header: 1 });
    expect(guide[0]).toEqual(["列名", "是否必填", "填写说明", "示例"]);
    expect(guide).toHaveLength(headers.length + 1);
    const supplierCode = guide.find((row) => row[0] === "供应商编号");
    expect(supplierCode?.[1]).toBe("必填");
    expect(supplierCode?.[2]).toContain("唯一");
  });
});

describe("readImportRows", () => {
  it("将中文表头映射为内部字段", () => {
    const sheet = XLSX.utils.aoa_to_sheet([
      ["供应商编号", "供应商名称", "统一社会信用代码", "主营分类"],
      ["SUP-000101", "示例科技有限公司", "91310000MA1K000000", "电子元器件"]
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "供应商导入模板");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

    expect(readImportRows(buffer)).toEqual([
      {
        supplier_code: "SUP-000101",
        name: "示例科技有限公司",
        credit_code: "91310000MA1K000000",
        primary_category_name: "电子元器件"
      }
    ]);
  });

  it("兼容旧的英文表头", () => {
    const sheet = XLSX.utils.aoa_to_sheet([
      ["supplier_code", "name", "credit_code", "primary_category_name"],
      ["SUP-000102", "示例供应商", "91310000MA1K000001", "电子元器件"]
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "供应商导入模板");
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

    expect(readImportRows(buffer)).toEqual([
      {
        supplier_code: "SUP-000102",
        name: "示例供应商",
        credit_code: "91310000MA1K000001",
        primary_category_name: "电子元器件"
      }
    ]);
  });
});
