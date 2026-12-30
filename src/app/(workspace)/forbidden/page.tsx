import Link from "next/link";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-col items-start px-6 py-12 sm:px-10">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-600">
          <ShieldAlert className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="mt-4 text-xs font-semibold tracking-[0.14em] text-brand-600">403 · 访问受限</div>
        <h1 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-slate-900">
          无权限访问
        </h1>
        <p className="mt-2 max-w-md text-[13px] leading-6 text-slate-500">
          当前账号是普通用户，只能查看工作台、供应商名录和详情。如需管理功能，请联系管理员调整权限。
        </p>
        <Link href="/dashboard" prefetch={false} className="btn-primary mt-5">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
          返回工作台
        </Link>
      </div>
    </div>
  );
}
