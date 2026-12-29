import Link from "next/link";
import { EmptyState } from "@/shared/components/ui";

export default function ForbiddenPage() {
  return (
    <div className="panel">
      <EmptyState
        title="无权限访问"
        description="当前账号是普通用户，只能查看工作台、供应商名录和详情。"
        action={<Link className="btn-primary" href="/dashboard">返回工作台</Link>}
      />
    </div>
  );
}
