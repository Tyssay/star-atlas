import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { BrandMark } from "@/shared/components/brand-mark";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-950 px-5 py-14 text-white">
      <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-50" />
      <div className="relative w-full max-w-2xl">
        <div className="flex items-center gap-3">
          <BrandMark className="h-9 w-9 text-white" />
          <div>
            <div className="font-display text-lg font-semibold tracking-wide">星谱</div>
            <div className="text-[11px] text-white/45">StarAtlas</div>
          </div>
        </div>
        <div className="mt-12 font-display text-[7rem] font-semibold leading-none tracking-[-0.06em] text-white/90 sm:text-[9rem]">
          404
        </div>
        <div className="atlas-rule mt-2 h-px w-44" />
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-[-0.02em]">这颗星不在图上</h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-white/55">
          您访问的页面可能已被移动或删除，请返回工作台重新检索。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            prefetch={false}
            className="btn-primary border-star bg-star text-brand-950 hover:border-amber-500 hover:bg-amber-500"
          >
            返回工作台
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </Link>
          <Link
            href="/suppliers"
            prefetch={false}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/40 hover:bg-white/10 hover:text-white"
          >
            浏览供应商名录
          </Link>
        </div>
      </div>
    </div>
  );
}
