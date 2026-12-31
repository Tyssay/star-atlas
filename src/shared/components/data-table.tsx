"use client";

import Link from "next/link";
import { LayoutGrid, Table2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { EmptyState } from "./ui";

export type DataTableView = "table" | "card";

export type DataTableColumn<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  width?: string;
  className?: string;
  headerClassName?: string;
  truncate?: boolean;
  sortDirection?: "asc" | "desc";
  cardRole?: "title" | "field" | "actions" | "hidden";
  cardLabel?: string;
};

export type DataTableViewLinks = {
  table: string;
  card: string;
};

export type DataTableCardViewConfig<T> = {
  render?: (row: T) => ReactNode;
  gridClassName?: string;
  view?: DataTableView;
  defaultView?: DataTableView;
  onViewChange?: (view: DataTableView) => void;
  viewLinks?: DataTableViewLinks;
  showSwitch?: boolean;
};

export function ListViewSwitch({
  view,
  tableHref,
  cardHref,
  onChange
}: {
  view: DataTableView;
  tableHref?: string;
  cardHref?: string;
  onChange?: (view: DataTableView) => void;
}) {
  const options = [
    { value: "table" as const, label: "表格", href: tableHref, Icon: Table2 },
    { value: "card" as const, label: "卡片", href: cardHref, Icon: LayoutGrid }
  ];

  return (
    <div
      role="group"
      aria-label="列表展示方式"
      className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 p-0.5"
    >
      {options.map(({ value, label, href, Icon }) => {
        const active = view === value;
        const className = `inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs font-medium transition-colors ${
          active
            ? "bg-white text-brand-700 shadow-xs ring-1 ring-slate-200"
            : "text-slate-500 hover:text-slate-800"
        }`;
        const content = (
          <>
            <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            {label}
          </>
        );

        if (href) {
          return (
            <Link
              key={value}
              href={href}
              prefetch={false}
              aria-current={active ? "true" : undefined}
              className={className}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            className={className}
            onClick={() => onChange?.(value)}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}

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

function defaultCardRenderer<T>(columns: DataTableColumn<T>[]) {
  const visibleColumns = columns.filter((column) => column.cardRole !== "hidden");
  const actionColumns = visibleColumns.filter(
    (column) =>
      column.cardRole === "actions" || (!column.cardRole && column.key === "actions")
  );
  const titleColumn =
    visibleColumns.find((column) => column.cardRole === "title") ??
    visibleColumns.find((column) => !actionColumns.includes(column));
  const fieldColumns = visibleColumns.filter(
    (column) =>
      column !== titleColumn &&
      column.cardRole !== "actions" &&
      !actionColumns.includes(column)
  );

  return function renderDefaultCard(row: T) {
    return (
      <article className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-3.5 shadow-panel sm:p-4">
        {titleColumn ? <div className="min-w-0">{titleColumn.cell(row)}</div> : null}
        {fieldColumns.length ? (
          <dl className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
            {fieldColumns.map((column) => (
              <div
                key={column.key}
                className="grid grid-cols-[minmax(4rem,auto)_minmax(0,1fr)] gap-x-3"
              >
                <dt className="text-slate-400">
                  {column.cardLabel ??
                    (typeof column.header === "string" ? column.header : column.key)}
                </dt>
                <dd className="min-w-0 text-slate-700 [overflow-wrap:anywhere]">
                  {column.cell(row)}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        {actionColumns.length ? (
          <div className="mt-auto flex justify-end gap-1 border-t border-slate-100 pt-3">
            {actionColumns.map((column) => (
              <div key={column.key} className="min-w-0">
                {column.cell(row)}
              </div>
            ))}
          </div>
        ) : null}
      </article>
    );
  };
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  rowClassName,
  minWidth = "720px",
  cardView,
  mobileCard,
  empty,
  className = ""
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  rowClassName?: (row: T) => string;
  minWidth?: string;
  cardView?: boolean | DataTableCardViewConfig<T>;
  mobileCard?: (row: T) => ReactNode;
  empty?: ReactNode;
  className?: string;
}) {
  const cardConfig = typeof cardView === "object" ? cardView : cardView ? {} : null;
  const cardEnabled = Boolean(cardConfig);
  const [internalView, setInternalView] = useState<DataTableView>(
    cardConfig?.defaultView ?? "table"
  );
  const activeView = cardConfig?.view ?? internalView;
  const cardRenderer = cardEnabled
    ? (cardConfig?.render ?? mobileCard ?? defaultCardRenderer(columns))
    : undefined;
  const cardContent = cardRenderer ?? mobileCard;
  const mobileCardContent = cardContent ?? defaultCardRenderer(columns);
  const isCardView = cardEnabled && activeView === "card";
  const isControlled = cardConfig?.view !== undefined;
  const switchHrefs = isControlled ? cardConfig?.viewLinks : undefined;
  const showSwitch = Boolean(
    cardEnabled &&
      cardConfig?.showSwitch !== false &&
      (isControlled ? Boolean(cardConfig?.onViewChange || switchHrefs) : true)
  );

  function handleViewChange(nextView: DataTableView) {
    if (!isControlled) {
      setInternalView(nextView);
    }
    cardConfig?.onViewChange?.(nextView);
  }

  return (
    <div className={`flex min-h-0 shrink flex-col ${className}`}>
      {showSwitch ? (
        <div className="hidden shrink-0 items-center justify-end border-b border-slate-100 px-4 py-2 md:flex">
          <ListViewSwitch
            view={activeView}
            tableHref={switchHrefs?.table}
            cardHref={switchHrefs?.card}
            onChange={switchHrefs ? undefined : handleViewChange}
          />
        </div>
      ) : null}

      {rows.length === 0 ? (
        <div className="flex min-h-64 flex-1 shrink-0 items-center justify-center overflow-auto">
          {empty ?? (
            <EmptyState
              title="暂无数据"
              description="当前列表没有可展示的记录，请调整筛选条件或稍后重试。"
            />
          )}
        </div>
      ) : isCardView && cardContent ? (
        <div className="data-table-scroll data-table-mobile-cards min-h-0 flex-1 overflow-auto p-3 sm:p-4">
          <div
            className={`data-table-card-grid ${
              cardConfig?.gridClassName ?? "grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3"
            }`}
          >
            {rows.map((row) => (
              <div key={rowKey(row)} className="h-full">
                {cardContent(row)}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div
            className="data-table-scroll hidden min-h-0 shrink overflow-auto md:block"
          >
            <table className="w-full table-fixed text-sm" style={{ minWidth }}>
              <colgroup>
                {columns.map((column) => (
                  <col key={column.key} style={{ width: column.width }} />
                ))}
              </colgroup>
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
                      className={`px-3 py-2.5 first:pl-4 last:pr-4 ${
                        column.headerClassName ?? ""
                      }`}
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
                    className={
                      rowClassName?.(row) ?? "transition-colors hover:bg-slate-50/80"
                    }
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`table-cell first:pl-4 last:pr-4 ${
                          column.truncate ? "truncate" : ""
                        } ${column.className ?? ""}`}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="data-table-mobile-cards min-h-0 shrink space-y-2.5 overflow-y-auto p-3 md:hidden">
            {rows.map((row) => (
              <div key={rowKey(row)}>{mobileCardContent(row)}</div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
