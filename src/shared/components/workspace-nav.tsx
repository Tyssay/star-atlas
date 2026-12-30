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

export function WorkspaceNav({ role }: { role: "admin" | "user" }) {
  const pathname = usePathname();
  const items = role === "admin" ? [...navigation, ...adminNavigation] : navigation;

  return (
    <nav
      className="relative flex gap-1 overflow-x-auto p-2 md:flex-1 md:flex-col md:p-3"
      aria-label="主导航"
    >
      {items.map((item) => {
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
            className={`relative flex min-h-11 shrink-0 items-center gap-3 rounded px-3 py-2 text-sm font-medium transition-colors duration-200 ${
              active
                ? "bg-white/10 text-white"
                : "text-white/65 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {active ? (
              <span
                className="absolute inset-x-3 bottom-0 h-0.5 bg-star md:inset-x-auto md:inset-y-2 md:left-0 md:h-auto md:w-0.5"
                aria-hidden="true"
              />
            ) : null}
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
