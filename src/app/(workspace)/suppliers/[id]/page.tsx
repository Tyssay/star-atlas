import { notFound } from "next/navigation";
import { listEntityAuditLogs } from "@/modules/audit";
import { getSupplier } from "@/modules/supplier";
import { SupplierDetail } from "@/modules/supplier/components/supplier-detail";
import { requirePageUser } from "@/shared/lib/auth";
import { getReferenceDate } from "@/shared/lib/env";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "供应商详情" };

export default async function SupplierDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const { id } = await params;
  let supplier;
  try {
    supplier = toPlain(await getSupplier(id));
  } catch {
    notFound();
  }
  const auditLogs = user.role === "admin"
    ? toPlain(await listEntityAuditLogs("supplier", BigInt(id)))
    : [];

  return (
    <SupplierDetail
      supplier={supplier}
      role={user.role}
      auditLogs={auditLogs}
      referenceDate={getReferenceDate().toISOString()}
    />
  );
}
