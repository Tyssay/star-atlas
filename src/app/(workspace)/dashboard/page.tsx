import { getDashboardData } from "@/modules/dashboard";
import { BeijingClock } from "@/modules/dashboard/components/beijing-clock";
import { DashboardAttention } from "@/modules/dashboard/components/dashboard-attention";
import { DashboardCharts } from "@/modules/dashboard/components/dashboard-charts";
import { DashboardRecentSuppliers } from "@/modules/dashboard/components/dashboard-recent-suppliers";
import { DashboardSummary } from "@/modules/dashboard/components/dashboard-summary";
import { PageHeader } from "@/shared/components/ui";
import { requirePageUser } from "@/shared/lib/auth";
import { formatDate } from "@/shared/lib/format";
import { toPlain } from "@/shared/lib/plain";

export const metadata = { title: "工作台" };

export default async function DashboardPage() {
  const user = await requirePageUser();
  const data = toPlain(await getDashboardData());
  const recentSuppliers = data.recentSuppliers.map((supplier) => ({
    id: String(supplier.id),
    supplierCode: supplier.supplierCode,
    name: supplier.name,
    status: supplier.status,
    riskLevel: supplier.riskLevel,
    currentRating: supplier.currentRating,
    updatedAt: new Date(supplier.updatedAt).toISOString()
  }));

  return (
    <>
      <PageHeader
        title="供应商态势"
        description={`${user.displayName}，这里汇总供应商主数据、五星评级和资质风险的实时变化。`}
        actions={<BeijingClock initialTime={new Date().toISOString()} />}
      />

      <DashboardSummary
        metrics={{
          totalSuppliers: data.metrics.totalSuppliers,
          activeSuppliers: data.metrics.activeSuppliers,
          unratedSuppliers: data.metrics.unratedSuppliers,
          highRiskSuppliers: data.metrics.highRiskSuppliers,
          averageRating: data.metrics.averageRating,
          qualificationExpiring: data.metrics.qualificationExpiring,
          qualificationExpiring30: data.metrics.qualificationExpiring30
        }}
      />

      <div className="mt-3">
        <DashboardCharts
          ratingDistribution={data.ratingDistribution}
          categoryDistribution={data.categoryDistribution}
          qualificationCounts={data.qualificationCounts}
          referenceDate={formatDate(data.referenceDate)}
        />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.55fr)]">
        <DashboardRecentSuppliers rows={recentSuppliers} />
        <DashboardAttention
          counts={{
            highRiskSuppliers: data.metrics.highRiskSuppliers,
            expiredQualificationSuppliers: data.qualificationCounts.expired,
            expiringQualificationSuppliers: data.qualificationCounts.expiring,
            expiringWithin30Suppliers: data.qualificationCounts.expiring30,
            unratedSuppliers: data.metrics.unratedSuppliers
          }}
          isAdmin={user.role === "admin"}
        />
      </div>
    </>
  );
}
