import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DataTable,
  ListViewSwitch,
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

  it("未配置卡片视图时只展示表格且不出现视图切换", () => {
    const { container, queryByRole } = render(
      <DataTable
        columns={columns}
        rows={[{ id: "1", name: "上海澄岳金属材料有限公司" }]}
        rowKey={(row) => row.id}
      />
    );

    expect(container.querySelector("table")).toBeInTheDocument();
    expect(container.querySelector(".data-table-card-grid")).toBeNull();
    expect(queryByRole("group", { name: "列表展示方式" })).toBeNull();
  });

  it("启用卡片视图并使用自定义渲染函数时隐藏表格", () => {
    const { container } = render(
      <DataTable
        columns={columns}
        rows={[{ id: "1", name: "上海澄岳金属材料有限公司" }]}
        rowKey={(row) => row.id}
        cardView={{
          view: "card",
          render: (row) => <article>卡片：{row.name}</article>
        }}
      />
    );

    expect(container.querySelector("table")).toBeNull();
    expect(container.querySelector(".data-table-card-grid")).toBeInTheDocument();
    expect(container).toHaveTextContent("卡片：上海澄岳金属材料有限公司");
  });

  it("未提供渲染函数时按列配置生成通用卡片", () => {
    const { container } = render(
      <DataTable
        columns={[
          { ...columns[0], cardRole: "title" },
          { ...columns[1], cardLabel: "供应商编号" },
          { key: "secret", header: "内部备注", cell: () => "不应展示", cardRole: "hidden" },
          { key: "actions", header: "操作", cell: () => <button type="button">查看</button> }
        ]}
        rows={[{ id: "S-001", name: "上海澄岳金属材料有限公司" }]}
        rowKey={(row) => row.id}
        cardView={{ view: "card" }}
      />
    );

    expect(container.querySelector("table")).toBeNull();
    expect(container.querySelector(".data-table-card-grid")).toBeInTheDocument();
    expect(container).toHaveTextContent("上海澄岳金属材料有限公司");
    expect(container).toHaveTextContent("供应商编号");
    expect(container).toHaveTextContent("S-001");
    expect(container).not.toHaveTextContent("不应展示");
    expect(container.querySelector("article button")).toHaveTextContent("查看");
  });

  it("未受控时通过内置切换按钮在表格与卡片之间切换", () => {
    const { container, getByRole } = render(
      <DataTable
        columns={columns}
        rows={[{ id: "1", name: "上海澄岳金属材料有限公司" }]}
        rowKey={(row) => row.id}
        cardView
      />
    );

    expect(container.querySelector("table")).toBeInTheDocument();

    fireEvent.click(getByRole("button", { name: "卡片" }));

    expect(container.querySelector("table")).toBeNull();
    expect(container.querySelector(".data-table-card-grid")).toBeInTheDocument();
    expect(getByRole("button", { name: "卡片" })).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(getByRole("button", { name: "表格" }));

    expect(container.querySelector("table")).toBeInTheDocument();
    expect(getByRole("button", { name: "表格" })).toHaveAttribute("aria-pressed", "true");
  });

  it("受控视图通过回调通知切换结果", () => {
    const onViewChange = vi.fn();
    const { container, getByRole } = render(
      <DataTable
        columns={columns}
        rows={[{ id: "1", name: "上海澄岳金属材料有限公司" }]}
        rowKey={(row) => row.id}
        cardView={{
          view: "table",
          render: (row) => <article>卡片：{row.name}</article>,
          onViewChange
        }}
      />
    );

    fireEvent.click(getByRole("button", { name: "卡片" }));

    expect(onViewChange).toHaveBeenCalledWith("card");
    expect(container.querySelector("table")).toBeInTheDocument();
  });

  it("受控视图可由列表自行放置切换控件", () => {
    const { queryByRole } = render(
      <DataTable
        columns={columns}
        rows={[{ id: "1", name: "上海澄岳金属材料有限公司" }]}
        rowKey={(row) => row.id}
        cardView={{ view: "table", render: (row) => <article>卡片：{row.name}</article> }}
      />
    );

    expect(queryByRole("group", { name: "列表展示方式" })).toBeNull();
  });

  it("视图切换控件标记当前展示方式", () => {
    const { getByRole } = render(
      <ListViewSwitch
        view="card"
        tableHref="/suppliers?view=table"
        cardHref="/suppliers?view=card"
      />
    );

    expect(getByRole("link", { name: "表格" })).toHaveAttribute(
      "href",
      "/suppliers?view=table"
    );
    expect(getByRole("link", { name: "卡片" })).toHaveAttribute("aria-current", "true");
  });
});
