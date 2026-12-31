import type { ReactNode } from "react";
import { EmptyState } from "./ui";

export type DataTableColumn<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  width?: string;
  className?: string;
  headerClassName?: string;
  sortDirection?: "asc" | "desc";
};

export function ListPage({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`flex min-h-0 flex-1 flex-col ${className}`}>{children}</div>;
}

export function ListPanel({
  title,
  description,
  actions,
  footer,
  children,
  className = ""
}: {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel flex min-h-0 shrink flex-col overflow-hidden ${className}`}>
      {title || actions ? (
        <div className="panel-header shrink-0 items-center">
          <div className="min-w-0">
            {title ? <h2 className="section-title">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-xs text-slate-500">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {children}
      {footer}
    </section>
  );
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  rowClassName,
  minWidth = "720px",
  mobileCard,
  empty,
  className = ""
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  rowClassName?: (row: T) => string;
  minWidth?: string;
  mobileCard?: (row: T) => ReactNode;
  empty?: ReactNode;
  className?: string;
}) {
  const useFixedLayout = columns.every((column) => Boolean(column.width));

  if (rows.length === 0) {
    return (
      <div className={`flex min-h-64 shrink-0 items-center justify-center overflow-auto ${className}`}>
        {empty ?? (
          <EmptyState
            title="暂无数据"
            description="当前列表没有可展示的记录，请调整筛选条件或稍后重试。"
          />
        )}
      </div>
    );
  }

  return (
    <div className={`flex min-h-0 shrink flex-col ${className}`}>
      <div className={`min-h-0 shrink overflow-auto ${mobileCard ? "hidden md:block" : ""}`}>
        <table className={`w-full text-sm ${useFixedLayout ? "table-fixed" : ""}`} style={{ minWidth }}>
          {useFixedLayout ? (
            <colgroup>
              {columns.map((column) => (
                <col key={column.key} style={{ width: column.width }} />
              ))}
            </colgroup>
          ) : null}
          <thead className="table-head">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    column.sortDirection === "asc"
                      ? "ascending"
                      : column.sortDirection === "desc"
                        ? "descending"
                        : undefined
                  }
                  className={`px-3 py-2.5 first:pl-4 last:pr-4 ${column.headerClassName ?? ""}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className={rowClassName?.(row) ?? "transition-colors hover:bg-slate-50/80"}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`table-cell first:pl-4 last:pr-4 ${column.className ?? ""}`}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mobileCard ? (
        <div className="min-h-0 shrink space-y-3 overflow-y-auto p-3 md:hidden">
          {rows.map((row) => (
            <div key={rowKey(row)}>{mobileCard(row)}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
