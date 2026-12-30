import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-col items-start px-6 py-14 sm:px-10">
        <span className="flex h-11 w-11 items-center justify-center rounded border border-amber-200 bg-amber-50 text-amber-700">
          <ShieldAlert className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="mt-5 text-xs font-semibold tracking-[0.16em] text-brand-600">403 · 访问受限</div>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-slate-900">
          无权限访问
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          当前账号是普通用户，只能查看工作台、供应商名录和详情。如需管理功能，请联系管理员调整权限。
        </p>
        <Link href="/dashboard" prefetch={false} className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          返回工作台
        </Link>
      </div>
    </div>
  );
}
