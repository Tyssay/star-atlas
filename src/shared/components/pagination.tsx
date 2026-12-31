import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from "lucide-react";
import type { ReactNode } from "react";
import { clampPage } from "@/shared/lib/list-pagination";
import { PaginationJump } from "./pagination-jump";
import { PageSizeSelect, type PageSizeOption } from "./page-size-select";

const baseButton =
  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1";

function PageNavigationLink({
  href,
  disabled,
  label,
  children,
  className = ""
}: {
  href: string;
  disabled: boolean;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={label}
      title={label}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : undefined}
      className={`${baseButton} ${className} ${
        disabled
          ? "pointer-events-none text-slate-300"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {children}
    </Link>
  );
}

export function Pagination({
  page,
  totalPages,
  total,
  hrefForPage,
  pageSize,
  pageSizeOptions,
  jump,
  className = ""
}: {
  page: number;
  totalPages: number;
  total?: number;
  hrefForPage: (page: number) => string;
  pageSize?: number;
  pageSizeOptions?: PageSizeOption[];
  jump?: {
    action: string;
    params?: Record<string, string | number | undefined>;
  };
  className?: string;
}) {
  const lastPage = Math.max(1, totalPages);
  const currentPage = clampPage(page, lastPage);
  const atStart = currentPage <= 1;
  const atEnd = currentPage >= lastPage;

  return (
    <nav
      aria-label="分页"
      className={`flex shrink-0 flex-col gap-2 border-t border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-2 ${className}`}
    >
      <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-start">
        {typeof total === "number" ? (
          <span className="whitespace-nowrap">
            共 <span className="font-medium tabular-nums text-slate-700">{total}</span> 条
          </span>
        ) : null}
        {typeof total === "number" ? <span className="h-3 w-px bg-slate-200" aria-hidden="true" /> : null}
        {pageSizeOptions && pageSizeOptions.length > 0 ? (
          <PageSizeSelect value={pageSize ?? pageSizeOptions[0].value} options={pageSizeOptions} />
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-2 sm:flex-wrap">
        <div
          className="inline-flex h-8 min-w-0 flex-1 items-center rounded-md border border-slate-200 bg-white sm:flex-initial"
          aria-live="polite"
        >
          <span className="hidden sm:inline-flex">
            <PageNavigationLink href={hrefForPage(1)} disabled={atStart} label="第一页">
              <ChevronsLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </PageNavigationLink>
          </span>
          <PageNavigationLink
            href={hrefForPage(Math.max(1, currentPage - 1))}
            disabled={atStart}
            label="上一页"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </PageNavigationLink>
          <span className="min-w-[86px] flex-1 border-x border-slate-200 px-2 text-center tabular-nums text-slate-600 sm:flex-initial">
            第 {currentPage} / {lastPage} 页
          </span>
          <PageNavigationLink
            href={hrefForPage(Math.min(lastPage, currentPage + 1))}
            disabled={atEnd}
            label="下一页"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </PageNavigationLink>
          <span className="hidden sm:inline-flex">
            <PageNavigationLink href={hrefForPage(lastPage)} disabled={atEnd} label="最后一页">
              <ChevronsRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            </PageNavigationLink>
          </span>
        </div>

        {jump ? (
          <PaginationJump
            action={jump.action}
            params={jump.params}
            currentPage={currentPage}
            lastPage={lastPage}
          />
        ) : null}
      </div>
    </nav>
  );
}
