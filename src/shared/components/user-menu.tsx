"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown, LogOut, Settings2 } from "lucide-react";

type UserMenuProps = {
  displayName: string;
  username: string;
  roleLabel: string;
  initial: string;
  compact?: boolean;
};

export function UserMenu({ displayName, username, roleLabel, initial, compact = false }: UserMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const settingsActive = pathname === "/settings" || pathname.startsWith("/settings/");

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`账户菜单：${displayName}`}
        onClick={() => setOpen((value) => !value)}
        className={
          compact
            ? "flex h-8 items-center gap-1.5 rounded-md px-1 transition-colors hover:bg-slate-100"
            : "sidebar-user-button flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-slate-50"
        }
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
          {initial}
        </span>
        {compact ? null : (
          <>
            <span className="sidebar-user-details min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium leading-tight text-slate-800">{displayName}</span>
              <span className="mt-0.5 block truncate text-[11px] leading-tight text-slate-400">{roleLabel}</span>
            </span>
            <ChevronsUpDown
              className="sidebar-user-chevron h-3.5 w-3.5 shrink-0 text-slate-400"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {open ? (
        <div
          role="menu"
          className={
            compact
              ? "absolute right-0 top-full z-40 mt-2 w-60 rounded-lg border border-slate-200 bg-white p-1.5 shadow-card"
              : "absolute bottom-0 left-full z-40 ml-3 w-60 rounded-lg border border-slate-200 bg-white p-1.5 shadow-card"
          }
        >
          <div className="border-b border-slate-100 px-2.5 pb-2 pt-1">
            <div className="truncate text-[13px] font-medium text-slate-900">{displayName}</div>
            <div className="mt-0.5 truncate text-[11px] text-slate-500">{roleLabel} · {username}</div>
          </div>
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={`mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] font-medium transition-colors ${
              settingsActive
                ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Settings2
              className={`h-4 w-4 ${settingsActive ? "text-brand-600" : "text-slate-400"}`}
              strokeWidth={1.8}
              aria-hidden="true"
            />
            系统设置
          </Link>
          <button
            type="button"
            role="menuitem"
            disabled={pending}
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] font-medium text-slate-700 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            {pending ? "正在退出…" : "退出登录"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
