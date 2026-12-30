"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, Maximize2, Minimize2, Moon, Sun } from "lucide-react";

const THEME_KEY = "star-atlas-theme";

const iconButton =
  "inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50";

function NotificationButton() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className={iconButton}
        aria-label="消息通知"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="消息通知"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label="消息通知"
          className="absolute right-0 top-full z-40 mt-2 w-64 rounded-lg border border-slate-200 bg-white p-3 shadow-card"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-slate-900">消息通知</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">建设中</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            消息中心即将上线，届时这里会显示审批、资质到期与系统通知。
          </p>
        </div>
      ) : null}
    </div>
  );
}

function ThemeButton() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // 隐私模式下无法写入时仅本次会话生效
    }
    setTheme(next);
  }

  const dark = theme === "dark";
  return (
    <button
      type="button"
      className={iconButton}
      aria-label={dark ? "切换到日间模式" : "切换到夜间模式"}
      title={dark ? "切换到日间模式" : "切换到夜间模式"}
      onClick={toggle}
    >
      {dark ? (
        <Sun className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      )}
    </button>
  );
}

function FullscreenButton() {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // 浏览器拒绝全屏时保持原状态
    }
  }

  return (
    <button
      type="button"
      className={iconButton}
      aria-label={fullscreen ? "退出全屏" : "进入全屏"}
      title={fullscreen ? "退出全屏" : "进入全屏"}
      onClick={toggle}
    >
      {fullscreen ? (
        <Minimize2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      ) : (
        <Maximize2 className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      )}
    </button>
  );
}

export function TopbarTools() {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <NotificationButton />
      <ThemeButton />
      <FullscreenButton />
    </div>
  );
}

const PAGE_LABELS: Array<[string, string, string]> = [
  ["/dashboard", "工作台", "态势总览"],
  ["/suppliers", "供应商名录", "内部工作区"],
  ["/categories", "分类管理", "多级分类"],
  ["/users", "用户管理", "账号与权限"],
  ["/import", "导入中心", "供应商 Excel"],
  ["/audit", "审计日志", "操作记录"]
];

export function TopbarBreadcrumb() {
  const pathname = usePathname();
  const matched = PAGE_LABELS.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  let section = matched?.[1] ?? "内部工作区";
  let detail = matched?.[2] ?? "工作区";
  if (matched?.[0] === "/suppliers" && pathname === "/suppliers/new") {
    section = "供应商名录";
    detail = "新增供应商";
  } else if (matched?.[0] === "/suppliers" && pathname.startsWith("/suppliers/")) {
    section = "供应商名录";
    detail = "供应商详情";
  }

  return (
    <div className="hidden min-w-0 items-center gap-2 text-[13px] text-slate-500 md:flex">
      <span className="truncate font-medium text-slate-700">{section}</span>
      <span className="text-slate-300" aria-hidden="true">/</span>
      <span className="truncate">{detail}</span>
    </div>
  );
}
