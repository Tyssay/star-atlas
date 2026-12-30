"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check } from "lucide-react";
import { Field } from "@/shared/components/ui";
import { statusLabels, riskLabels } from "@/shared/lib/format";

interface CategoryOption {
  id: string;
  name: string;
  isActive: boolean;
}

interface SupplierFormValue {
  id?: string;
  supplierCode?: string;
  name?: string;
  shortName?: string | null;
  creditCode?: string | null;
  country?: string;
  province?: string | null;
  city?: string | null;
  address?: string | null;
  website?: string | null;
  companyType?: string | null;
  legalRepresentative?: string | null;
  registeredCapital?: string | number | { toString(): string } | null;
  establishedDate?: string | null;
  businessScope?: string | null;
  status?: string;
  statusReason?: string | null;
  riskLevel?: string;
  ownerName?: string | null;
  source?: string | null;
  onboardingDate?: string | null;
  notes?: string | null;
  version?: number;
  categoryRels?: { categoryId: string; isPrimary: boolean }[];
}

export function SupplierForm({
  supplier,
  categories
}: {
  supplier?: SupplierFormValue;
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    supplier?.categoryRels?.map((item) => item.categoryId) ?? []
  );
  const [primaryCategory, setPrimaryCategory] = useState(
    supplier?.categoryRels?.find((item) => item.isPrimary)?.categoryId ?? ""
  );

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage("");
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "").trim();
    const payload = {
      supplierCode: value("supplierCode") || undefined,
      name: value("name"),
      shortName: value("shortName") || null,
      creditCode: value("creditCode") || null,
      country: value("country") || "中国",
      province: value("province") || null,
      city: value("city") || null,
      address: value("address") || null,
      website: value("website") || null,
      companyType: value("companyType") || null,
      legalRepresentative: value("legalRepresentative") || null,
      registeredCapital: value("registeredCapital") ? Number(value("registeredCapital")) : null,
      establishedDate: value("establishedDate") || null,
      businessScope: value("businessScope") || null,
      status: value("status") || "active",
      statusReason: value("statusReason") || null,
      riskLevel: value("riskLevel") || "low",
      ownerName: value("ownerName") || null,
      source: value("source") || null,
      onboardingDate: value("onboardingDate") || null,
      notes: value("notes") || null,
      categoryIds: selectedCategories.map(Number),
      primaryCategoryId: primaryCategory ? Number(primaryCategory) : null,
      ...(supplier?.version ? { version: supplier.version } : {})
    };

    try {
      const response = await fetch(supplier?.id ? `/api/suppliers/${supplier.id}` : "/api/suppliers", {
        method: supplier?.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) {
        setErrors(result?.error?.fields ?? {});
        setMessage(result?.error?.message ?? "保存失败");
        return;
      }
      router.push(`/suppliers/${result.data.id}`);
      router.refresh();
    } catch {
      setMessage("无法连接服务，请稍后重试");
    } finally {
      setPending(false);
    }
  }

  function toggleCategory(id: string) {
    setSelectedCategories((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
    if (primaryCategory === id && selectedCategories.includes(id)) {
      setPrimaryCategory("");
    }
  }

  return (
    <form className="space-y-6" onSubmit={submit}>
      {message ? (
        <div className="notice-error" role="alert">
          {message}
        </div>
      ) : null}

      <section className="panel p-5">
        <h2 className="section-title mb-4">基础信息</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="供应商名称 *" error={errors.name}>
            <input className="input" name="name" defaultValue={supplier?.name ?? ""} required />
          </Field>
          <Field label="供应商编号" error={errors.supplierCode}>
            <input
              className="input"
              name="supplierCode"
              defaultValue={supplier?.supplierCode ?? ""}
              placeholder="留空自动生成"
            />
          </Field>
          <Field label="简称" error={errors.shortName}>
            <input className="input" name="shortName" defaultValue={supplier?.shortName ?? ""} />
          </Field>
          <Field label="统一社会信用代码" error={errors.creditCode}>
            <input className="input" name="creditCode" defaultValue={supplier?.creditCode ?? ""} maxLength={18} />
          </Field>
          <Field label="企业类型" error={errors.companyType}>
            <input className="input" name="companyType" defaultValue={supplier?.companyType ?? ""} />
          </Field>
          <Field label="法定代表人" error={errors.legalRepresentative}>
            <input className="input" name="legalRepresentative" defaultValue={supplier?.legalRepresentative ?? ""} />
          </Field>
          <Field label="注册资本（元）" error={errors.registeredCapital}>
            <input
              className="input"
              name="registeredCapital"
              type="number"
              min="0"
              step="0.01"
              defaultValue={
                supplier?.registeredCapital === null || supplier?.registeredCapital === undefined
                  ? ""
                  : String(supplier.registeredCapital)
              }
            />
          </Field>
          <Field label="成立日期" error={errors.establishedDate}>
            <input className="input" name="establishedDate" type="date" defaultValue={supplier?.establishedDate?.slice(0, 10) ?? ""} />
          </Field>
          <Field label="官网" error={errors.website}>
            <input className="input" name="website" type="url" defaultValue={supplier?.website ?? ""} placeholder="https://" />
          </Field>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="section-title mb-4">合作与风险</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="合作状态" error={errors.status}>
            <select className="input" name="status" defaultValue={supplier?.status ?? "active"}>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="风险等级" error={errors.riskLevel}>
            <select className="input" name="riskLevel" defaultValue={supplier?.riskLevel ?? "low"}>
              {Object.entries(riskLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="负责人" error={errors.ownerName}>
            <input className="input" name="ownerName" defaultValue={supplier?.ownerName ?? ""} />
          </Field>
          <Field label="来源" error={errors.source}>
            <input className="input" name="source" defaultValue={supplier?.source ?? ""} />
          </Field>
          <Field label="准入日期" error={errors.onboardingDate}>
            <input className="input" name="onboardingDate" type="date" defaultValue={supplier?.onboardingDate?.slice(0, 10) ?? ""} />
          </Field>
          <Field label="状态说明" error={errors.statusReason} className="md:col-span-2">
            <input className="input" name="statusReason" defaultValue={supplier?.statusReason ?? ""} />
          </Field>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="section-title mb-4">地址与经营范围</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="国家/地区" error={errors.country}>
            <input className="input" name="country" defaultValue={supplier?.country ?? "中国"} />
          </Field>
          <Field label="省/直辖市" error={errors.province}>
            <input className="input" name="province" defaultValue={supplier?.province ?? ""} />
          </Field>
          <Field label="城市" error={errors.city}>
            <input className="input" name="city" defaultValue={supplier?.city ?? ""} />
          </Field>
          <Field label="地址" error={errors.address}>
            <input className="input" name="address" defaultValue={supplier?.address ?? ""} />
          </Field>
          <Field label="经营范围" error={errors.businessScope} className="md:col-span-2 xl:col-span-4">
            <textarea className="input min-h-24" name="businessScope" defaultValue={supplier?.businessScope ?? ""} />
          </Field>
          <Field label="备注" error={errors.notes} className="md:col-span-2 xl:col-span-4">
            <textarea className="input min-h-24" name="notes" defaultValue={supplier?.notes ?? ""} />
          </Field>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="section-title">分类归属</h2>
        <p className="mt-1 text-xs text-slate-500">可选择多个分类，并指定一个主营分类。</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.filter((category) => category.isActive).map((category) => {
            const selected = selectedCategories.includes(category.id);
            return (
              <button
                type="button"
                key={category.id}
                onClick={() => toggleCategory(category.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded border px-3 text-sm font-medium transition-colors ${
                  selected
                    ? "border-brand-500 bg-brand-50 text-brand-800"
                    : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-800"
                }`}
              >
                {selected ? <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" /> : null}
                {category.name}
              </button>
            );
          })}
        </div>
        <Field label="主营分类" error={errors.primaryCategoryId} className="mt-4 max-w-sm">
          <select
            className="input"
            value={primaryCategory}
            onChange={(event) => setPrimaryCategory(event.target.value)}
          >
            <option value="">暂不指定</option>
            {categories
              .filter((category) => selectedCategories.includes(category.id))
              .map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
          </select>
        </Field>
      </section>

      <div className="sticky bottom-0 z-10 flex justify-end gap-2 border border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(11,32,43,0.06)] backdrop-blur">
        <button type="button" className="btn-secondary" onClick={() => router.back()} disabled={pending}>取消</button>
        <button type="submit" className="btn-primary" disabled={pending}>
          {pending ? "正在保存…" : supplier?.id ? "保存修改" : "创建供应商"}
        </button>
      </div>
    </form>
  );
}
