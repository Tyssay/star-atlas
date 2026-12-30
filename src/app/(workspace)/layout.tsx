import { BrandMark } from "@/shared/components/brand-mark";
import { TopbarBreadcrumb, TopbarTools } from "@/shared/components/topbar";
import { UserMenu } from "@/shared/components/user-menu";
import { WorkspaceNav } from "@/shared/components/workspace-nav";
import { requirePageUser } from "@/shared/lib/auth";
import { roleLabels } from "@/shared/lib/format";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const initial = user.displayName.trim().slice(0, 1) || "星";
  const roleLabel = roleLabels[user.role] ?? user.role;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-canvas md:grid md:grid-cols-[236px_minmax(0,1fr)]">
      <a href="#main-content" className="skip-link">
        跳到主要内容
      </a>
      <aside className="flex shrink-0 flex-col border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="hidden h-16 items-center justify-start gap-2.5 px-4 md:flex">
          <BrandMark className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <div className="text-[15px] font-semibold tracking-tight text-slate-900">星谱StarAtlas</div>
            <div className="mt-1 text-[11px] text-slate-400">供应商与资质管理</div>
          </div>
        </div>
        <WorkspaceNav role={user.role} />
        <div className="mt-auto hidden border-t border-slate-200 p-2 md:block">
          <UserMenu
            displayName={user.displayName}
            username={user.username}
            roleLabel={roleLabel}
            initial={initial}
          />
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:h-screen">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-slate-200 bg-white/80 px-4 backdrop-blur sm:px-6 lg:px-8">
          <TopbarBreadcrumb />
          <span className="ml-1 text-sm font-semibold text-slate-900 md:hidden">星谱</span>
          <div className="ml-auto flex items-center gap-2">
            <TopbarTools />
            <span className="hidden h-5 w-px bg-slate-200 md:block" aria-hidden="true" />
            <div className="md:hidden">
              <UserMenu
                compact
                displayName={user.displayName}
                username={user.username}
                roleLabel={roleLabel}
                initial={initial}
              />
            </div>
          </div>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col overflow-y-auto px-4 py-5 outline-none sm:px-6 sm:py-6 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
