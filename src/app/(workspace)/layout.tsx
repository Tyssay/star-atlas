import { BrandMark } from "@/shared/components/brand-mark";
import { LogoutButton } from "@/shared/components/logout-button";
import { WorkspaceNav } from "@/shared/components/workspace-nav";
import { requirePageUser } from "@/shared/lib/auth";
import { roleLabels } from "@/shared/lib/format";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const initial = user.displayName.trim().slice(0, 1) || "星";

  return (
    <div className="min-h-screen bg-canvas md:grid md:grid-cols-[252px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-white/10 bg-brand-950 md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex h-14 items-center gap-3 px-5 md:h-20">
          <span className="flex h-10 w-10 items-center justify-center rounded border border-white/15 bg-white/[0.06]">
            <BrandMark className="h-8 w-8 text-white" />
          </span>
          <div>
            <div className="font-display text-lg font-semibold tracking-wide text-white">星谱</div>
            <div className="text-[11px] text-white/45">StarAtlas</div>
          </div>
        </div>
        <div className="hidden px-6 pb-2 pt-4 text-[11px] font-medium text-white/40 md:block">
          供应商主数据平台
        </div>
        <WorkspaceNav role={user.role} />
        <div className="mt-auto hidden border-t border-white/10 px-5 py-4 md:block">
          <div className="text-xs text-white/40">当前权限</div>
          <div className="mt-1 text-sm text-white/75">{roleLabels[user.role]}</div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">
          <div className="hidden items-center gap-2 text-sm text-slate-500 md:flex">
            <span className="font-medium text-slate-700">供应商主数据</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
            <span>内部工作区</span>
          </div>
          <div className="font-display text-lg font-semibold text-brand-950 md:hidden">星谱</div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden h-9 w-9 items-center justify-center rounded bg-brand-50 font-display text-sm font-semibold text-brand-800 sm:flex">
              {initial}
            </div>
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold text-slate-800">{user.displayName}</div>
              <div className="text-xs text-slate-500">{roleLabels[user.role]} · {user.username}</div>
            </div>
            <LogoutButton />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1560px] px-4 py-5 sm:px-7 sm:py-7 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}
