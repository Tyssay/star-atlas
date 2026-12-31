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
  let supplierId: bigint | null = null;
  try {
    const parsedId = BigInt(id);
    if (parsedId > 0n) supplierId = parsedId;
  } catch {
    supplierId = null;
  }
  const [supplier, auditLogs] = await Promise.all([
    getSupplier(id).then(toPlain).catch(() => null),
    user.role === "admin" && supplierId
      ? listEntityAuditLogs("supplier", supplierId).then(toPlain)
      : Promise.resolve([])
  ]);
  if (!supplier) notFound();

  return (
    <SupplierDetail
      supplier={supplier}
      role={user.role}
      auditLogs={auditLogs}
      referenceDate={getReferenceDate().toISOString()}
    />
  );
}
