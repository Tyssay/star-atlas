import { redirect } from "next/navigation";
import { LoginForm } from "@/modules/auth/components/login-form";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { BrandMark } from "@/shared/components/brand-mark";
import { getCurrentUser } from "@/shared/lib/auth";

export const metadata = { title: "登录" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-canvas lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,0.95fr)]">
      <section className="on-dark relative hidden min-h-screen overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-slate-950 text-white lg:flex lg:flex-col lg:justify-between">
        <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-30" />
        <div
          className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative p-10 xl:p-14">
          <div className="flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <div className="leading-tight">
              <div className="text-[17px] font-semibold tracking-tight">星谱 StarAtlas</div>
              <div className="text-xs text-white/50">供应商名录管理系统</div>
            </div>
          </div>

          <div className="mt-24 max-w-xl xl:mt-28">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white/75">
              供应商主数据平台
            </span>
            <h1 className="mt-5 text-5xl font-semibold leading-[1.16] tracking-[-0.03em] xl:text-[3.4rem]">
              让供应关系
              <br />
              <span className="text-brand-200">清晰可见、可追溯。</span>
            </h1>
            <p className="mt-5 max-w-lg text-[15px] leading-7 text-white/60">
              从准入档案到五星评级，从资质期限到每次变更，让供应商主数据始终可查、可判、可追溯。
            </p>
          </div>
        </div>

        <div className="relative grid grid-cols-3 border-t border-white/10 bg-white/[0.04] backdrop-blur-sm">
          <div className="border-r border-white/10 px-8 py-5">
            <strong className="text-2xl font-semibold tabular-nums">100</strong>
            <span className="mt-1 block text-xs text-white/50">演示供应商</span>
          </div>
          <div className="border-r border-white/10 px-8 py-5">
            <strong className="text-2xl font-semibold text-amber-300">5 星</strong>
            <span className="mt-1 block text-xs text-white/50">可追溯评级</span>
          </div>
          <div className="px-8 py-5">
            <strong className="text-2xl font-semibold">两级</strong>
            <span className="mt-1 block text-xs text-white/50">读写权限</span>
          </div>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
        <div className="w-full max-w-[400px]">
          <div className="mb-9 flex items-center gap-2.5 lg:hidden">
            <BrandMark className="h-9 w-9" />
            <div className="leading-tight">
              <div className="text-[15px] font-semibold text-slate-900">星谱 StarAtlas</div>
              <div className="text-[11px] text-slate-500">供应商名录管理系统</div>
            </div>
          </div>

          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-slate-900">欢迎回来</h2>
          <p className="mt-1.5 text-[13px] leading-5 text-slate-500">
            使用管理员或普通用户账号进入供应商工作区。
          </p>

          <LoginForm />

          <p className="mt-8 border-t border-slate-200 pt-4 text-xs leading-5 text-slate-500">
            系统不开放自助注册。首次部署请运行
            <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">pnpm db:seed:admin</code>
            创建管理员。
          </p>
        </div>
      </section>
    </main>
  );
}
