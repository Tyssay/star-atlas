import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="panel w-full max-w-md p-8 text-center">
        <div className="text-5xl font-semibold text-brand-700">404</div>
        <h1 className="mt-3 text-xl font-semibold text-slate-900">页面不存在</h1>
        <p className="mt-2 text-sm text-slate-500">您访问的页面可能已被移动或删除。</p>
        <Link href="/dashboard" className="btn-primary mt-5">
          返回工作台
        </Link>
      </div>
    </div>
  );
}
