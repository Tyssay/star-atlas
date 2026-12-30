import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageSizeSelect, type PageSizeOption } from "./page-size-select";

type PageItem = number | "ellipsis";

function paginationWindow(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 4) [2, 3, 4, 5].forEach((page) => pages.add(page));
  if (current >= total - 3) {
    [total - 4, total - 3, total - 2, total - 1].forEach((page) => pages.add(page));
  }
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const window: PageItem[] = [];
  let previous = 0;
  for (const page of sorted) {
    if (previous && page - previous > 1) window.push("ellipsis");
    window.push(page);
    previous = page;
  }
  return window;
}

const baseButton =
  "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-md border px-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1";

export function Pagination({
  page,
  totalPages,
  total,
  hrefForPage,
  pageSize,
  pageSizeOptions,
  className = ""
}: {
  page: number;
  totalPages: number;
  total?: number;
  hrefForPage: (page: number) => string;
  pageSize?: number;
  pageSizeOptions?: PageSizeOption[];
  className?: string;
}) {
  if (totalPages <= 0) return null;
  const items = paginationWindow(page, totalPages);
  const atStart = page <= 1;
  const atEnd = page >= totalPages;

  return (
    <nav
      aria-label="分页"
      className={`flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-slate-200 bg-white px-4 py-2.5 text-[13px] text-slate-500 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {typeof total === "number" ? (
          <span>
            共 <span className="font-medium tabular-nums text-slate-700">{total}</span> 条
          </span>
        ) : null}
        {typeof total === "number" ? (
          <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
            |
          </span>
        ) : null}
        <span>
          第 <span className="font-medium tabular-nums text-slate-700">{page}</span> / {totalPages} 页
        </span>
        {pageSizeOptions && pageSizeOptions.length > 0 ? (
          <PageSizeSelect value={pageSize ?? pageSizeOptions[0].value} options={pageSizeOptions} />
        ) : null}
      </div>
      <div className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-end">
        <Link
          href={hrefForPage(Math.max(1, page - 1))}
          prefetch={false}
          aria-disabled={atStart}
          tabIndex={atStart ? -1 : undefined}
          className={`${baseButton} ${
            atStart
              ? "pointer-events-none border-slate-200 bg-white text-slate-300"
              : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          <span className="hidden sm:inline">上一页</span>
        </Link>
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <span key={`ellipsis-${index}`} className="w-6 text-center text-slate-400" aria-hidden="true">
              …
            </span>
          ) : (
            <Link
              key={item}
              href={hrefForPage(item)}
              prefetch={false}
              aria-current={item === page ? "page" : undefined}
              className={`${baseButton} ${
                item === page
                  ? "on-dark border-brand-600 bg-brand-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {item}
            </Link>
          )
        )}
        <Link
          href={hrefForPage(Math.min(totalPages, page + 1))}
          prefetch={false}
          aria-disabled={atEnd}
          tabIndex={atEnd ? -1 : undefined}
          className={`${baseButton} ${
            atEnd
              ? "pointer-events-none border-slate-200 bg-white text-slate-300"
              : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <span className="hidden sm:inline">下一页</span>
          <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
