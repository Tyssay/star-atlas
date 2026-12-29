"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="panel w-full max-w-md p-8 text-center">
        <div className="text-4xl text-red-500" aria-hidden="true">!</div>
        <h1 className="mt-3 text-xl font-semibold text-slate-900">页面加载失败</h1>
        <p className="mt-2 text-sm text-slate-500">
          {error.message || "服务暂时不可用，请稍后重试。"}
        </p>
        <button type="button" className="btn-primary mt-5" onClick={reset}>
          重试
        </button>
      </div>
    </div>
  );
}
