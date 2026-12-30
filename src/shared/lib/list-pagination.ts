export const LIST_PAGE_SIZES = [10, 20, 50, 100] as const;

export function isListPageSize(value: number) {
  return (LIST_PAGE_SIZES as readonly number[]).includes(value);
}

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function clampPage(page: number, totalPages: number) {
  const lastPage = Number.isFinite(totalPages) ? Math.max(1, Math.trunc(totalPages)) : 1;
  const requestedPage = Number.isFinite(page) ? Math.trunc(page) : 1;
  return Math.min(lastPage, Math.max(1, requestedPage));
}

export function parseListPagination(searchParams: SearchParams) {
  const requestedPage = Math.floor(Number(first(searchParams.page)));
  const requestedPageSize = Number(first(searchParams.pageSize));
  return {
    page: Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    pageSize: isListPageSize(requestedPageSize) ? requestedPageSize : 20
  };
}

export function buildListPageHref(pathname: string, page: number, pageSize: number) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (pageSize !== 20) params.set("pageSize", String(pageSize));
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
