"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  ScrollText,
  Tags,
  Upload,
  UsersRound
} from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "工作台", icon: LayoutDashboard },
  { href: "/suppliers", label: "供应商名录", icon: Building2 }
];

const adminNavigation = [
  { href: "/categories", label: "分类管理", icon: Tags },
  { href: "/users", label: "用户管理", icon: UsersRound },
  { href: "/import", label: "导入中心", icon: Upload },
  { href: "/audit", label: "审计日志", icon: ScrollText }
];

export function WorkspaceNav({
  role,
  onNavigate
}: {
  role: "admin" | "user";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const prefetch = process.env.NODE_ENV === "production" ? null : false;
  const groups = role === "admin"
    ? [
        { label: "工作区", items: navigation },
        { label: "管理", items: adminNavigation }
      ]
    : [{ label: "工作区", items: navigation }];

  return (
    <nav
      className="sidebar-nav flex min-h-0 flex-1 flex-col gap-0.5 overflow-x-hidden overflow-y-auto px-3 pb-3 pt-2"
      aria-label="主导航"
    >
      {groups.map((group, groupIndex) => (
        <div key={group.label} className="sidebar-nav-group block">
          <p
            className={`sidebar-group-title block px-2.5 pb-2 text-xs font-medium text-slate-400 ${
              groupIndex > 0 ? "pt-5" : "pt-1"
            }`}
          >
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={prefetch}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.label}
                  title={item.label}
                  onClick={onNavigate}
                  className={`sidebar-nav-item relative flex min-h-9 w-full shrink-0 items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {active ? (
                    <span
                      className="absolute bottom-1 left-0 top-1 block w-0.5 rounded-r bg-brand-600"
                      aria-hidden="true"
                    />
                  ) : null}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-brand-600" : "text-slate-400"}`}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span className="sidebar-nav-label">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
