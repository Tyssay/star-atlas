"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode
} from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";

export function ListFilter({
  activeCount = 0,
  title = "高级筛选",
  clearHref,
  clearLabel = "清除条件",
  applyLabel = "应用筛选",
  panelClassName = "w-[min(45rem,calc(100vw-2rem))]",
  children
}: {
  activeCount?: number;
  title?: string;
  clearHref: string;
  clearLabel?: string;
  applyLabel?: string;
  panelClassName?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      if (
        triggerRef.current?.contains(event.target) ||
        panelRef.current?.contains(event.target) ||
        event.target.closest('[role="listbox"]')
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleClear(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    event.currentTarget.closest("form")?.reset();
    setOpen(false);
    router.push(clearHref);
  }

  return (
    <div className="relative flex items-center gap-1.5">
      <button
        ref={triggerRef}
        type="button"
        className="btn-secondary btn-xs"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
        筛选
        {activeCount > 0 ? (
          <span className="inline-flex min-w-4 items-center justify-center rounded bg-brand-600 px-1 text-[10px] font-semibold leading-4 text-white">
            {activeCount}
          </span>
        ) : null}
      </button>
      {open ? (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label={title}
          className={`absolute right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-card ${panelClassName}`}
        >
          <div className="border-b border-slate-100 px-4 py-3">
            <div className="text-[13px] font-semibold text-slate-900">{title}</div>
          </div>
          <div className="p-4">{children}</div>
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50 px-4 py-2.5">
            <a className="btn-secondary btn-xs" href={clearHref} onClick={handleClear}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              {clearLabel}
            </a>
            <button type="submit" className="btn-primary btn-xs ml-auto">
              <Search className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
              {applyLabel}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
