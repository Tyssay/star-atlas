"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import { BrandMark } from "@/shared/components/brand-mark";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="panel w-full max-w-md overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-6 py-4">
          <BrandMark className="h-8 w-8" />
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-900">星谱</div>
            <div className="text-[11px] text-slate-500">StarAtlas · 供应商主数据平台</div>
          </div>
        </div>
        <div className="p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-slate-900">
            页面加载失败
          </h1>
          <p className="mt-1.5 break-words text-[13px] leading-6 text-slate-500" role="alert">
            {error.message || "服务暂时不可用，请稍后重试。"}
          </p>
          <button type="button" className="btn-primary mt-5" onClick={reset}>
            <RotateCw className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            重新加载
          </button>
        </div>
      </div>
    </div>
  );
}
