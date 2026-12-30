"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import { AtlasBackdrop } from "@/shared/components/atlas-backdrop";
import { BrandMark } from "@/shared/components/brand-mark";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="panel w-full max-w-lg overflow-hidden">
        <div className="relative overflow-hidden bg-brand-950 px-6 py-5 text-white">
          <AtlasBackdrop className="absolute inset-0 h-full w-full text-white opacity-50" />
          <div className="relative flex items-center gap-3">
            <BrandMark className="h-8 w-8 text-white" />
            <div>
              <div className="font-display text-base font-semibold">星谱</div>
              <div className="text-[11px] text-white/50">StarAtlas · 供应商主数据平台</div>
            </div>
          </div>
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex h-10 w-10 items-center justify-center rounded border border-red-200 bg-red-50 text-red-700">
            <AlertTriangle className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-slate-900">
            页面加载失败
          </h1>
          <p className="mt-2 break-words text-sm leading-6 text-slate-500" role="alert">
            {error.message || "服务暂时不可用，请稍后重试。"}
          </p>
          <button type="button" className="btn-primary mt-6" onClick={reset}>
            <RotateCw className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            重新加载
          </button>
        </div>
      </div>
    </div>
  );
}
