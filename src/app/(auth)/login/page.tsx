import { redirect } from "next/navigation";
import { LoginForm } from "@/modules/auth/components/login-form";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { BrandMark } from "@/shared/components/brand-mark";
import { getCurrentUser } from "@/shared/lib/auth";

export const metadata = { title: "登录" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(440px,0.92fr)]">
      <section className="relative hidden min-h-screen overflow-hidden bg-brand-950 text-white lg:flex lg:flex-col lg:justify-between">
        <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-80" />
        <div className="relative p-10 xl:p-14">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded border border-white/15 bg-white/[0.06]">
              <BrandMark className="h-9 w-9 text-white" />
            </span>
            <div>
              <div className="font-display text-xl font-semibold tracking-wide">星谱 StarAtlas</div>
              <div className="text-xs text-white/45">供应商名录管理系统</div>
            </div>
          </div>

          <div className="mt-24 max-w-xl xl:mt-32">
            <div className="atlas-rule mb-6 h-px w-20" aria-hidden="true" />
            <h1 className="font-display text-5xl font-semibold leading-[1.22] tracking-[-0.025em] xl:text-6xl">
              把供应关系
              <br />
              放进一张清晰的星图
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-white/65">
              从准入档案到五星评级，从资质期限到每次变更，让供应商主数据始终可查、可判、可追溯。
            </p>
          </div>
        </div>

        <div className="relative grid grid-cols-3 border-t border-white/10 bg-brand-950/60 backdrop-blur-sm">
          <div className="border-r border-white/10 px-8 py-6">
            <strong className="font-display text-3xl font-semibold">100</strong>
            <span className="mt-1 block text-xs text-white/45">演示供应商</span>
          </div>
          <div className="border-r border-white/10 px-8 py-6">
            <strong className="font-display text-3xl font-semibold text-star">5 星</strong>
            <span className="mt-1 block text-xs text-white/45">可追溯评级</span>
          </div>
          <div className="px-8 py-6">
            <strong className="font-display text-3xl font-semibold">两级</strong>
            <span className="mt-1 block text-xs text-white/45">读写权限</span>
          </div>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-[420px]">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded bg-brand-950">
              <BrandMark className="h-8 w-8 text-white" />
            </span>
            <div>
              <div className="font-display text-lg font-semibold text-brand-950">星谱 StarAtlas</div>
              <div className="text-[11px] text-slate-500">供应商名录管理系统</div>
            </div>
          </div>

          <div className="atlas-rule mb-5 h-px w-12 lg:hidden" aria-hidden="true" />
          <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-slate-900">登录星谱</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            使用管理员或普通用户账号进入供应商工作区。
          </p>

          <LoginForm />

          <p className="mt-10 border-t border-slate-200 pt-5 text-xs leading-5 text-slate-500">
            系统不开放自助注册。首次部署请运行
            <code className="mx-1 rounded-sm bg-slate-100 px-1.5 py-0.5 text-slate-700">pnpm db:seed:admin</code>
            创建管理员。
          </p>
        </div>
      </section>
    </main>
  );
}
