"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  ScrollText,
  Settings2,
  Tags,
  Upload,
  UsersRound
} from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "工作台", icon: LayoutDashboard },
  { href: "/suppliers", label: "供应商名录", icon: Building2 },
  { href: "/settings", label: "系统设置", icon: Settings2 }
];

const adminNavigation = [
  { href: "/categories", label: "分类管理", icon: Tags },
  { href: "/users", label: "用户管理", icon: UsersRound },
  { href: "/import", label: "导入中心", icon: Upload },
  { href: "/audit", label: "审计日志", icon: ScrollText }
];

export function WorkspaceNav({ role }: { role: "admin" | "user" }) {
  const pathname = usePathname();
  const groups = role === "admin"
    ? [
        { label: "工作区", items: navigation },
        { label: "管理", items: adminNavigation }
      ]
    : [{ label: "工作区", items: navigation }];

  return (
    <nav
      className="flex gap-1 overflow-x-auto px-2 py-2 md:flex-1 md:flex-col md:gap-0.5 md:overflow-visible md:px-3 md:pb-0 md:pt-2"
      aria-label="主导航"
    >
      {groups.map((group, groupIndex) => (
        <div key={group.label} className="contents md:block">
          <p
            className={`hidden px-2.5 pb-1.5 text-[11px] font-medium text-slate-400 md:block ${
              groupIndex > 0 ? "pt-5" : "pt-1"
            }`}
          >
            {group.label}
          </p>
          <div className="contents md:flex md:flex-col md:gap-0.5">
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
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex min-h-9 shrink-0 items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150 md:w-full ${
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {active ? (
                    <span
                      className="absolute bottom-1 left-0 top-1 hidden w-0.5 rounded-r bg-brand-600 md:block"
                      aria-hidden="true"
                    />
                  ) : null}
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-brand-600" : "text-slate-400"}`}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
