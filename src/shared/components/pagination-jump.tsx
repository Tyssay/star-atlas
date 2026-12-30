"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { clampPage } from "@/shared/lib/list-pagination";

export function PaginationJump({
  action,
  params,
  currentPage,
  lastPage
}: {
  action: string;
  params?: Record<string, string | number | undefined>;
  currentPage: number;
  lastPage: number;
}) {
  const router = useRouter();
  const [value, setValue] = useState(String(currentPage));
  const disabled = lastPage <= 1;

  useEffect(() => {
    setValue(String(currentPage));
  }, [currentPage]);

  function normalizedValue() {
    const parsed = Number(value);
    return clampPage(Number.isFinite(parsed) && value !== "" ? parsed : currentPage, lastPage);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const targetPage = normalizedValue();
    setValue(String(targetPage));
    if (targetPage === currentPage) return;

    const query = new URLSearchParams();
    for (const [key, entry] of Object.entries(params ?? {})) {
      if (entry !== undefined && key !== "page") query.set(key, String(entry));
    }
    if (targetPage > 1) query.set("page", String(targetPage));
    const queryString = query.toString();
    router.push(queryString ? `${action}?${queryString}` : action);
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-1.5">
      <label className="flex items-center gap-1.5">
        <span className="whitespace-nowrap">跳至</span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          disabled={disabled}
          maxLength={6}
          onChange={(event) => setValue(event.target.value.replace(/\D/g, ""))}
          onBlur={() => setValue(String(normalizedValue()))}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          aria-label="跳转页码"
          className="h-8 w-12 rounded-md border border-slate-200 bg-white px-1 text-center text-xs tabular-nums text-slate-700 outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100 disabled:bg-slate-50 disabled:text-slate-300"
        />
        <span className="whitespace-nowrap">页</span>
      </label>
      <button
        type="submit"
        disabled={disabled}
        className="h-8 rounded-md px-2 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:text-slate-300"
      >
        前往
      </button>
    </form>
  );
}
