import Link from "next/link";
import { LogoutButton } from "@/shared/components/logout-button";
import { requirePageUser } from "@/shared/lib/auth";
import { roleLabels } from "@/shared/lib/format";

const navigation = [
  { href: "/dashboard", label: "工作台", icon: "◫" },
  { href: "/suppliers", label: "供应商名录", icon: "▤" }
];

const adminNavigation = [
  { href: "/categories", label: "分类管理", icon: "▦" },
  { href: "/users", label: "用户管理", icon: "♙" },
  { href: "/import", label: "导入中心", icon: "⇧" },
  { href: "/audit", label: "审计日志", icon: "◷" }
];

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const items = user.role === "admin" ? [...navigation, ...adminNavigation] : navigation;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[228px_1fr]">
      <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-xl text-star">★</span>
          <div>
            <div className="font-semibold text-slate-900">星谱 StarAtlas</div>
            <div className="text-[11px] text-slate-400">供应商主数据</div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col" aria-label="主导航">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-11 shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-brand-50 hover:text-brand-700"
            >
              <span className="w-5 text-center text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
          <div className="text-sm text-slate-500">企业内部供应商主数据平台</div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium text-slate-800">{user.displayName}</div>
              <div className="text-xs text-slate-400">{roleLabels[user.role]} · {user.username}</div>
            </div>
            <LogoutButton />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7">{children}</main>
      </div>
    </div>
  );
}
