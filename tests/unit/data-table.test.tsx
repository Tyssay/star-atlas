import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  DataTable,
  type DataTableColumn
} from "@/shared/components/data-table";

afterEach(cleanup);

type Row = {
  id: string;
  name: string;
};

const columns: DataTableColumn<Row>[] = [
  {
    key: "name",
    header: "名称",
    cell: (row) => row.name
  },
  {
    key: "id",
    header: "编号",
    cell: (row) => row.id
  }
];

describe("DataTable", () => {
  it("列未配置宽度时也使用固定布局，避免分页内容改变列宽", () => {
    const { container, rerender } = render(
      <DataTable
        columns={columns}
        rows={[{ id: "1", name: "短名称" }]}
        rowKey={(row) => row.id}
      />
    );

    const table = container.querySelector("table");
    expect(table).toHaveClass("table-fixed");
    expect(table?.querySelectorAll("col")).toHaveLength(columns.length);
    expect(container.querySelector(".data-table-scroll")).toHaveClass("data-table-scroll");

    rerender(
      <DataTable
        columns={columns}
        rows={[{ id: "2", name: "切换到另一页后出现的很长很长的分类名称" }]}
        rowKey={(row) => row.id}
      />
    );

    expect(container.querySelector("table")).toHaveClass("table-fixed");
    expect(container.querySelectorAll("col")).toHaveLength(columns.length);
  });

  it("固定布局会保留调用方配置的列宽", () => {
    const { container } = render(
      <DataTable
        columns={[
          { ...columns[0], width: "27%" },
          { ...columns[1], width: "16%" }
        ]}
        rows={[{ id: "1", name: "短名称" }]}
        rowKey={(row) => row.id}
      />
    );

    const widths = [...container.querySelectorAll("col")].map(
      (column) => column.style.width
    );
    expect(widths).toEqual(["27%", "16%"]);
  });

  it("可为固定宽度的文本列开启单行省略", () => {
    const { container } = render(
      <DataTable
        columns={[
          { ...columns[0], width: "27%", truncate: true },
          { ...columns[1], width: "16%" }
        ]}
        rows={[{ id: "1", name: "很长很长的分类名称" }]}
        rowKey={(row) => row.id}
      />
    );

    const cells = container.querySelectorAll("td");
    expect(cells[0]).toHaveClass("truncate");
    expect(cells[1]).not.toHaveClass("truncate");
  });
});
