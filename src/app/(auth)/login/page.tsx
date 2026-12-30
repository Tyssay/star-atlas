import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LoginAtlasPanel } from "@/modules/auth/components/login-atlas-panel";
import { LoginForm } from "@/modules/auth/components/login-form";
import { getCurrentUser } from "@/shared/lib/auth";
import { BrandMark } from "@/shared/components/brand-mark";

export const metadata = { title: "登录" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="min-h-dvh overflow-x-hidden bg-canvas lg:h-dvh lg:overflow-hidden">
      <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-[3fr_2fr] lg:overflow-hidden">
        <LoginAtlasPanel />

        <section className="flex min-h-dvh min-w-0 flex-col bg-white lg:h-dvh lg:min-h-0 lg:overflow-y-auto">
          <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-6 sm:px-10 lg:h-20 lg:px-12">
            <div className="flex min-w-0 items-center gap-2.5">
              <BrandMark className="h-7 w-7 shrink-0" />
              <span className="min-w-0 truncate text-[13px] font-semibold tracking-tight text-slate-900">
                星谱 StarAtlas
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <ShieldCheck
                className="h-3.5 w-3.5 text-slate-400"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              内部系统 · 受控访问
            </div>
          </header>

          <div className="flex flex-1 items-center px-6 pb-12 pt-2 sm:px-10 sm:pb-14 lg:px-12 lg:pb-10 lg:pt-2">
            <div className="mx-auto w-full max-w-[404px]">
              <div className="text-center">
                <h1 className="text-[2rem] font-semibold leading-none tracking-[-0.035em] text-slate-900">
                  登录
                </h1>
                <p className="mt-4 text-[13px] leading-6 text-slate-500">
                  使用管理员或内部用户账号进入星谱工作区。
                </p>
              </div>

              <LoginForm />

              <div className="mt-8 flex items-start gap-2.5 border-t border-slate-200 pt-5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <p className="text-xs leading-5 text-slate-500">
                  账号由系统管理员统一创建，系统不开放自助注册。
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
