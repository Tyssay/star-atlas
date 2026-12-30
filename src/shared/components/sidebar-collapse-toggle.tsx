"use client";

import { useEffect, useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { SIDEBAR_STORAGE_KEY } from "@/shared/lib/sidebar";

export function SidebarCollapseToggle() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const sync = () => setCollapsed(document.documentElement.dataset.sidebar === "collapsed");
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== SIDEBAR_STORAGE_KEY) return;
      const next =
        event.key === null
          ? localStorage.getItem(SIDEBAR_STORAGE_KEY) === "collapsed"
          : event.newValue === "collapsed";
      if (next) document.documentElement.dataset.sidebar = "collapsed";
      else delete document.documentElement.dataset.sidebar;
      setCollapsed(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function toggle() {
    const next = document.documentElement.dataset.sidebar !== "collapsed";
    if (next) document.documentElement.dataset.sidebar = "collapsed";
    else delete document.documentElement.dataset.sidebar;
    setCollapsed(next);
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "collapsed" : "expanded");
    } catch {
      // 隐私模式或存储受限时，本次会话仍可正常收起侧边栏
    }
  }

  return (
    <button
      type="button"
      className="sidebar-toggle hidden h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:inline-flex"
      aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
      aria-expanded={!collapsed}
      aria-controls="workspace-sidebar"
      title={collapsed ? "展开侧边栏" : "收起侧边栏"}
      onClick={toggle}
    >
      <PanelLeftOpen
        className="sidebar-toggle-expand h-4 w-4"
        strokeWidth={1.8}
        aria-hidden="true"
      />
      <PanelLeftClose
        className="sidebar-toggle-collapse h-4 w-4"
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </button>
  );
}
