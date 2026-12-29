import { redirect } from "next/navigation";
import { LoginForm } from "@/modules/auth/components/login-form";
import { getCurrentUser } from "@/shared/lib/auth";

export const metadata = { title: "登录" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(19,134,127,0.34),transparent_34%),radial-gradient(circle_at_85%_75%,rgba(217,154,0,0.14),transparent_28%)]" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-white shadow-2xl md:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden bg-brand-900 p-12 text-white md:flex md:flex-col md:justify-between">
          <div>
            <div className="mb-8 inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-2xl text-star">★</span>
              <div>
                <div className="text-xl font-semibold">星谱 StarAtlas</div>
                <div className="text-xs text-white/60">供应商名录管理系统</div>
              </div>
            </div>
            <h1 className="max-w-sm text-4xl font-semibold leading-tight">
              一册清供应商标谱
              <br />
              五星评级有据可查
            </h1>
            <p className="mt-5 max-w-md leading-7 text-white/65">
              统一管理供应商档案、资质、联系人、附件与评级历史，让每一次变更都清晰可追溯。
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="rounded-xl bg-white/5 p-3"><strong className="block text-xl">100</strong><span className="text-white/55">演示供应商</span></div>
            <div className="rounded-xl bg-white/5 p-3"><strong className="block text-xl">5 星</strong><span className="text-white/55">可追溯评级</span></div>
            <div className="rounded-xl bg-white/5 p-3"><strong className="block text-xl">两级</strong><span className="text-white/55">读写权限</span></div>
          </div>
        </section>
        <section className="bg-white p-8 sm:p-12">
          <div className="mb-8 md:hidden">
            <div className="text-lg font-semibold text-brand-900">★ 星谱 StarAtlas</div>
          </div>
          <h2 className="text-2xl font-semibold text-slate-900">登录工作台</h2>
          <p className="mt-2 text-slate-500">使用管理员或普通用户账号登录。</p>
          <LoginForm />
          <p className="mt-8 text-xs leading-5 text-slate-400">
            系统不开放自助注册。首次部署请运行 <code>pnpm db:seed:admin</code> 创建管理员。
          </p>
        </section>
      </div>
    </main>
  );
}
