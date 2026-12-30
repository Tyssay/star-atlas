import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/shared/components/brand-mark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-5 py-14">
      <div className="w-full max-w-xl">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-9 w-9" />
          <div className="leading-tight">
            <div className="text-[15px] font-semibold text-slate-900">星谱 StarAtlas</div>
            <div className="text-[11px] text-slate-500">供应商主数据平台</div>
          </div>
        </div>
        <div className="mt-12 text-[6.5rem] font-semibold leading-none tracking-[-0.05em] text-slate-200">
          404
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-slate-900">
          这颗星不在图上
        </h1>
        <p className="mt-2 max-w-md text-[13px] leading-6 text-slate-500">
          您访问的页面可能已被移动或删除，请返回工作台重新检索。
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/dashboard" prefetch={false} className="btn-primary">
            返回工作台
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
          </Link>
          <Link href="/suppliers" prefetch={false} className="btn-secondary">
            浏览供应商名录
          </Link>
        </div>
      </div>
    </div>
  );
}
