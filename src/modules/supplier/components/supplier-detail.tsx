"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  ContactRound,
  History,
  MapPin,
  Paperclip,
  Pencil,
  Star
} from "lucide-react";
import { QualificationStatusIndicator } from "@/modules/supplier/components/qualification-status-indicator";
import { useConfirm } from "@/shared/components/confirm-dialog";
import { DataTable, type DataTableColumn } from "@/shared/components/data-table";
import { FileUpload } from "@/shared/components/file-upload";
import { SelectField } from "@/shared/components/form-controls";
import { useToast } from "@/shared/components/toast";
import { Badge, EmptyState, Field, StarRating } from "@/shared/components/ui";
import { qualificationStatus } from "@/shared/lib/domain";
import {
  formatDate,
  formatDateTime,
  riskLabels,
  statusLabels
} from "@/shared/lib/format";

const tabs = [
  ["overview", "基本信息"],
  ["contacts", "联系人"],
  ["addresses", "地址场所"],
  ["qualifications", "资质证照"],
  ["ratings", "五星评级"],
  ["files", "附件资料"],
  ["audit", "变更记录"]
] as const;

type Tab = (typeof tabs)[number][0];

const ADDRESS_TYPE_OPTIONS = [
  { value: "office", label: "办公地址" },
  { value: "registered", label: "注册地址" },
  { value: "factory", label: "工厂" },
  { value: "warehouse", label: "仓库" }
];

const VERIFICATION_STATUS_OPTIONS = [
  { value: "pending", label: "待核验" },
  { value: "verified", label: "已核验" },
  { value: "rejected", label: "已驳回" }
];

function mimeForFile(file: File) {
  if (file.type) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    pdf: "application/pdf",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    txt: "text/plain"
  };
  return map[extension ?? ""] ?? "application/octet-stream";
}

export function SupplierDetail({
  supplier,
  role,
  auditLogs,
  referenceDate
}: {
  supplier: any;
  role: "admin" | "user";
  auditLogs: any[];
  referenceDate: string;
}) {
  const router = useRouter();
  const confirmAction = useConfirm();
  const { showToast } = useToast();
  const [tab, setTab] = useState<Tab>("overview");
  const [pending, setPending] = useState(false);
  const [panel, setPanel] = useState<"" | "contact" | "address" | "qualification">("");
  const isAdmin = role === "admin";
  const refDate = new Date(referenceDate);

  async function request(url: string, options: RequestInit, successMessage = "操作成功") {
    setPending(true);
    try {
      const response = await fetch(url, options);
      const contentType = response.headers.get("content-type") ?? "";
      const payload = contentType.includes("application/json") ? await response.json() : null;
      if (!response.ok) {
        showToast({
          type: "error",
          title: "操作失败",
          description: payload?.error?.message ?? "请稍后重试",
          duration: 6000
        });
        return null;
      }
      showToast({ type: "success", title: successMessage });
      router.refresh();
      return payload;
    } catch {
      showToast({
        type: "error",
        title: "操作失败",
        description: "无法连接服务，请稍后重试",
        duration: 6000
      });
      return null;
    } finally {
      setPending(false);
    }
  }

  async function submitJson(url: string, method: string, body: unknown, successMessage: string) {
    return request(
      url,
      { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
      successMessage
    );
  }

  async function submitRating(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await submitJson(
      `/api/suppliers/${supplier.id}/ratings`,
      "POST",
      { rating: Number(form.get("rating")), comment: String(form.get("comment") ?? "") },
      "评级已保存，历史记录已新增"
    );
    if (result) event.currentTarget.reset();
  }

  async function submitContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await submitJson(
      `/api/suppliers/${supplier.id}/contacts`,
      "POST",
      {
        name: String(form.get("name") ?? ""),
        title: String(form.get("title") ?? "") || null,
        phone: String(form.get("phone") ?? "") || null,
        email: String(form.get("email") ?? "") || null,
        isPrimary: form.get("isPrimary") === "on",
        isActive: true
      },
      "联系人已添加"
    );
    if (result) {
      event.currentTarget.reset();
      setPanel("");
    }
  }

  async function submitAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await submitJson(
      `/api/suppliers/${supplier.id}/addresses`,
      "POST",
      {
        addressType: String(form.get("addressType") ?? "office"),
        province: String(form.get("province") ?? "") || null,
        city: String(form.get("city") ?? "") || null,
        district: String(form.get("district") ?? "") || null,
        detail: String(form.get("detail") ?? ""),
        isDefault: form.get("isDefault") === "on"
      },
      "地址已添加"
    );
    if (result) {
      event.currentTarget.reset();
      setPanel("");
    }
  }

  async function submitQualification(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await submitJson(
      `/api/suppliers/${supplier.id}/qualifications`,
      "POST",
      {
        name: String(form.get("name") ?? ""),
        qualificationType: String(form.get("qualificationType") ?? "primary"),
        certificateNo: String(form.get("certificateNo") ?? "") || null,
        issuer: String(form.get("issuer") ?? "") || null,
        issuedAt: String(form.get("issuedAt") ?? "") || null,
        expiresAt: String(form.get("expiresAt") ?? "") || null,
        verificationStatus: String(form.get("verificationStatus") ?? "pending")
      },
      "资质已添加"
    );
    if (result) {
      event.currentTarget.reset();
      setPanel("");
    }
  }

  async function uploadFile(file: File) {
    setPending(true);
    const mimeType = mimeForFile(file);
    try {
      const urlResponse = await fetch("/api/files/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierId: Number(supplier.id),
          filename: file.name,
          mimeType,
          sizeBytes: file.size,
          fileType: "supplier"
        })
      });
      const urlPayload = await urlResponse.json();
      if (!urlResponse.ok) throw new Error(urlPayload?.error?.message ?? "获取上传地址失败");
      const uploadResponse = await fetch(urlPayload.data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": mimeType },
        body: file
      });
      if (!uploadResponse.ok) throw new Error("上传文件失败");
      const metadataResponse = await fetch("/api/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierId: Number(supplier.id),
          filename: file.name,
          mimeType,
          sizeBytes: file.size,
          fileType: "supplier",
          storageKey: urlPayload.data.storageKey
        })
      });
      const metadataPayload = await metadataResponse.json();
      if (!metadataResponse.ok) throw new Error(metadataPayload?.error?.message ?? "保存附件失败");
      showToast({ type: "success", title: "附件已上传" });
      router.refresh();
    } catch (error) {
      showToast({
        type: "error",
        title: "上传附件失败",
        description: error instanceof Error ? error.message : "请稍后重试",
        duration: 6000
      });
      throw error;
    } finally {
      setPending(false);
    }
  }

  async function downloadFile(id: string) {
    const response = await fetch(`/api/files/${id}`);
    const payload = await response.json();
    if (response.ok) window.location.href = payload.data.url;
    else {
      showToast({
        type: "error",
        title: "下载附件失败",
        description: payload?.error?.message ?? "请稍后重试",
        duration: 6000
      });
    }
  }

  async function changeStatus(status: string) {
    const confirmed = await confirmAction({
      title: "更改供应商状态",
      description: `确认将供应商状态改为“${statusLabels[status]}”吗？`,
      confirmTone: status === "active" ? "primary" : "danger"
    });
    if (!confirmed) return;
    await submitJson(`/api/suppliers/${supplier.id}`, "PUT", { status }, "供应商状态已更新");
  }

  async function deleteSupplier() {
    const confirmed = await confirmAction({
      title: "停用供应商档案",
      description: "确认停用并删除该供应商档案吗？该记录将不再出现在名录中。",
      confirmTone: "danger"
    });
    if (!confirmed) return;
    await request(`/api/suppliers/${supplier.id}`, { method: "DELETE" }, "供应商已停用");
  }

  async function deleteRelated(url: string, label: string) {
    const confirmed = await confirmAction({
      title: `删除${label}`,
      description: `确认删除该${label}吗？此操作不可撤销。`,
      confirmTone: "danger"
    });
    if (!confirmed) return;
    await request(url, { method: "DELETE" }, `${label}已删除`);
  }

  return (
    <>
      <div className="mb-5 border-b border-slate-200 pb-4">
        <Link
          href="/suppliers"
          prefetch={false}
          className="inline-flex items-center gap-1 text-[13px] text-slate-500 hover:text-brand-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
          返回供应商名录
        </Link>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="page-title">{supplier.name}</h1>
              <Badge tone={supplier.status}>{statusLabels[supplier.status]}</Badge>
              <Badge tone={supplier.riskLevel}>{riskLabels[supplier.riskLevel]}</Badge>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[13px] text-slate-500">
              <span>{supplier.supplierCode}</span>
              <StarRating rating={supplier.currentRating} />
              <span className="tabular-nums">最近更新 {formatDateTime(supplier.updatedAt)}</span>
            </div>
          </div>
          {isAdmin ? (
            <div className="flex flex-wrap gap-2">
              <Link className="btn-secondary" href={`/suppliers/${supplier.id}/edit`} prefetch={false}>
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                编辑档案
              </Link>
              <button className="btn-secondary" onClick={() => { setTab("ratings"); }}>修改评级</button>
              {supplier.status === "active" ? (
                <button className="btn-secondary" onClick={() => changeStatus("suspended")} disabled={pending}>暂停合作</button>
              ) : (
                <button className="btn-primary" onClick={() => changeStatus("active")} disabled={pending}>恢复合作</button>
              )}
              <button className="btn-danger" onClick={deleteSupplier} disabled={pending}>停用档案</button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-2">
          {tabs
            .filter(([key]) => key !== "audit" || isAdmin)
            .map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`-mb-px min-h-10 shrink-0 border-b-2 px-3 text-[13px] font-medium transition-colors ${
                  tab === key
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
        </div>

        <div className="p-4 sm:p-5">
          {tab === "overview" ? (
            <div className="grid gap-x-8 gap-y-5 md:grid-cols-2 xl:grid-cols-3">
              {[
                ["统一社会信用代码", supplier.creditCode],
                ["供应商简称", supplier.shortName],
                ["企业类型", supplier.companyType],
                ["法定代表人", supplier.legalRepresentative],
                ["注册资本", supplier.registeredCapital ? `¥ ${supplier.registeredCapital}` : null],
                ["成立日期", formatDate(supplier.establishedDate)],
                ["所在地区", [supplier.province, supplier.city].filter(Boolean).join(" · ")],
                ["详细地址", supplier.address],
                ["官方网站", supplier.website],
                ["负责人", supplier.ownerName],
                ["准入日期", formatDate(supplier.onboardingDate)],
                ["来源", supplier.source],
                ["主营分类", supplier.categoryRels.find((item: any) => item.isPrimary)?.category.name],
                ["合作状态说明", supplier.statusReason],
                ["最近评级", supplier.lastRatedAt ? formatDate(supplier.lastRatedAt) : null]
              ].map(([label, value]) => (
                <div key={String(label)} className="border-t border-slate-100 pt-3">
                  <div className="text-xs text-slate-400">{label}</div>
                  <div className="mt-1 break-words text-slate-800">{value || "—"}</div>
                </div>
              ))}
              <div className="md:col-span-2 xl:col-span-3">
                <div className="text-xs text-slate-400">经营范围</div>
                <p className="mt-1 whitespace-pre-wrap leading-6 text-slate-700">{supplier.businessScope || "—"}</p>
              </div>
              <div className="md:col-span-2 xl:col-span-3">
                <div className="text-xs text-slate-400">备注</div>
                <p className="mt-1 whitespace-pre-wrap leading-6 text-slate-700">{supplier.notes || "—"}</p>
              </div>
            </div>
          ) : null}

          {tab === "contacts" ? (
            <>
              {isAdmin ? (
                <div className="mb-3 flex justify-end">
                  <button className="btn-primary" onClick={() => setPanel(panel === "contact" ? "" : "contact")}>
                    {panel === "contact" ? "收起表单" : "添加联系人"}
                  </button>
                </div>
              ) : null}
              {panel === "contact" ? (
                <form className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 md:grid-cols-3" onSubmit={submitContact}>
                  <Field label="姓名 *"><input className="input" name="name" required /></Field>
                  <Field label="职务"><input className="input" name="title" /></Field>
                  <Field label="电话"><input className="input" name="phone" /></Field>
                  <Field label="邮箱"><input className="input" name="email" type="email" /></Field>
                  <label className="flex min-h-9 items-center gap-2 self-end text-[13px] text-slate-700">
                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300" name="isPrimary" /> 设为主要联系人
                  </label>
                  <div className="flex items-end justify-end">
                    <button className="btn-primary" type="submit" disabled={pending}>保存联系人</button>
                  </div>
                </form>
              ) : null}
              {supplier.contacts.length ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {supplier.contacts.map((contact: any) => (
                    <article key={contact.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[13px] font-semibold text-slate-900">{contact.name}</div>
                          <div className="mt-1 text-xs text-slate-500">{contact.title || "职务未填"}</div>
                        </div>
                        {contact.isPrimary ? <Badge tone="active">主要联系人</Badge> : null}
                      </div>
                      <dl className="mt-4 space-y-2 text-sm text-slate-600">
                        <div><dt className="inline text-slate-400">电话：</dt><dd className="inline">{contact.phone || "—"}</dd></div>
                        <div><dt className="inline text-slate-400">邮箱：</dt><dd className="inline break-all">{contact.email || "—"}</dd></div>
                      </dl>
                      {isAdmin ? (
                        <button className="table-action-danger mt-2 -ml-2" onClick={() => deleteRelated(`/api/contacts/${contact.id}`, "联系人")}>
                          删除联系人
                        </button>
                      ) : null}
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="暂无联系人"
                  description="管理员可添加供应商的主要联系人和业务联系人。"
                  icon={<ContactRound className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
                />
              )}
            </>
          ) : null}

          {tab === "addresses" ? (
            <>
              {isAdmin ? (
                <div className="mb-3 flex justify-end">
                  <button className="btn-primary" onClick={() => setPanel(panel === "address" ? "" : "address")}>
                    {panel === "address" ? "收起表单" : "添加地址"}
                  </button>
                </div>
              ) : null}
              {panel === "address" ? (
                <form className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 md:grid-cols-3" onSubmit={submitAddress}>
                  <SelectField
                    label="地址类型"
                    name="addressType"
                    defaultValue="office"
                    options={ADDRESS_TYPE_OPTIONS}
                  />
                  <Field label="省"><input className="input" name="province" /></Field>
                  <Field label="市"><input className="input" name="city" /></Field>
                  <Field label="区"><input className="input" name="district" /></Field>
                  <Field label="详细地址 *" className="md:col-span-2"><input className="input" name="detail" required /></Field>
                  <label className="flex min-h-9 items-center gap-2 text-[13px]">
                    <input type="checkbox" className="h-4 w-4 rounded border-slate-300" name="isDefault" /> 设为默认地址
                  </label>
                  <div className="flex items-end justify-end md:col-span-2">
                    <button className="btn-primary" type="submit" disabled={pending}>保存地址</button>
                  </div>
                </form>
              ) : null}
              {supplier.addresses.length ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {supplier.addresses.map((address: any) => (
                    <article key={address.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="flex items-center justify-between gap-3">
                        <strong className="text-slate-800">{{ registered: "注册地址", office: "办公地址", factory: "工厂", warehouse: "仓库" }[address.addressType as string]}</strong>
                        {address.isDefault ? <Badge tone="active">默认地址</Badge> : null}
                      </div>
                      <p className="mt-3 leading-6 text-slate-600">
                        {[address.province, address.city, address.district, address.detail].filter(Boolean).join(" ")}
                      </p>
                      {isAdmin ? (
                        <button className="table-action-danger mt-2 -ml-2" onClick={() => deleteRelated(`/api/addresses/${address.id}`, "地址")}>删除地址</button>
                      ) : null}
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="暂无地址"
                  description="管理员可维护注册地址、办公地址、工厂和仓库。"
                  icon={<MapPin className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
                />
              )}
            </>
          ) : null}

          {tab === "qualifications" ? (
            <>
              {isAdmin ? (
                <div className="mb-3 flex justify-end">
                  <button className="btn-primary" onClick={() => setPanel(panel === "qualification" ? "" : "qualification")}>
                    {panel === "qualification" ? "收起表单" : "添加资质"}
                  </button>
                </div>
              ) : null}
              {panel === "qualification" ? (
                <form className="mb-4 grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 md:grid-cols-3" onSubmit={submitQualification}>
                  <Field label="资质名称 *"><input className="input" name="name" required /></Field>
                  <Field label="证书编号"><input className="input" name="certificateNo" /></Field>
                  <Field label="发证机构"><input className="input" name="issuer" /></Field>
                  <Field label="发证日期"><input className="input" name="issuedAt" type="date" /></Field>
                  <Field label="到期日期"><input className="input" name="expiresAt" type="date" /></Field>
                  <SelectField
                    label="核验状态"
                    name="verificationStatus"
                    defaultValue="pending"
                    options={VERIFICATION_STATUS_OPTIONS}
                  />
                  <div className="flex items-end justify-end md:col-span-3">
                    <button className="btn-primary" type="submit" disabled={pending}>保存资质</button>
                  </div>
                </form>
              ) : null}
              {supplier.qualifications.length ? (
                <div className="space-y-3">
                  {supplier.qualifications.map((qualification: any) => {
                    const status = qualificationStatus(qualification.expiresAt, refDate);
                    return (
                      <article key={qualification.id} className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
                        <div>
                          <div className="text-[13px] font-semibold text-slate-900">{qualification.name}</div>
                          <div className="mt-1 text-sm text-slate-500">
                            {qualification.issuer || "发证机构未填"} · {qualification.certificateNo || "无证书编号"}
                          </div>
                          <div className="mt-2 text-xs text-slate-400">
                            发证 {formatDate(qualification.issuedAt)} · 到期 {formatDate(qualification.expiresAt)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <QualificationStatusIndicator status={status} />
                          {isAdmin ? (
                            <button className="table-action-danger" onClick={() => deleteRelated(`/api/qualifications/${qualification.id}`, "资质")}>删除</button>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  title="暂无资质证照"
                  description="添加资质后可实时计算有效、临期和过期状态。"
                  icon={<BadgeCheck className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
                />
              )}
            </>
          ) : null}

          {tab === "ratings" ? (
            <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
              <div>
                <div className="on-dark rounded-lg bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-card">
                  <div className="text-xs text-white/65">当前五星评级</div>
                  <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          star <= supplier.currentRating
                            ? "fill-amber-300 text-amber-300"
                            : "text-white/25"
                        }`}
                        strokeWidth={1.6}
                      />
                    ))}
                  </div>
                  <div className="mt-2 text-base font-medium">{supplier.currentRating ? `${supplier.currentRating} 星` : "未评级"}</div>
                  <div className="mt-3 text-xs text-white/60">最近评级：{formatDate(supplier.lastRatedAt)}</div>
                </div>
                {isAdmin ? (
                  <form className="panel mt-4 space-y-4 p-4" onSubmit={submitRating}>
                    <h3 className="font-semibold text-slate-900">新增评级</h3>
                    <SelectField
                      label="星级 *"
                      name="rating"
                      required
                      defaultValue=""
                      placeholder="请选择星级"
                      options={[5, 4, 3, 2, 1].map((rating) => ({
                        value: String(rating),
                        label: `${rating} 星`
                      }))}
                    />
                    <Field label="评级说明 *">
                      <textarea className="input min-h-28" name="comment" required placeholder="填写评级依据或调整原因" />
                    </Field>
                    <button className="btn-primary w-full" type="submit" disabled={pending}>保存评级</button>
                  </form>
                ) : null}
              </div>
              <div>
                <h3 className="mb-4 font-semibold text-slate-900">评级历史</h3>
                {supplier.ratings.length ? (
                  <ol className="relative ml-2 border-l border-slate-200 pl-6">
                    {supplier.ratings.map((rating: any) => (
                      <li key={rating.id} className="relative pb-6">
                        <span className="absolute -left-[30px] top-1 h-3 w-3 rounded-full border-2 border-white bg-amber-400 shadow-xs" />
                        <div className="flex flex-wrap items-center gap-3">
                          <StarRating rating={rating.rating} />
                          <span className="text-xs text-slate-400">{formatDateTime(rating.ratedAt)}</span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap leading-6 text-slate-700">{rating.comment}</p>
                        <div className="mt-1 text-xs text-slate-400">评级人：{rating.rater?.displayName ?? "系统"}</div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyState
                    title="暂无评级历史"
                    description="每次管理员评级都会在此保留一条不可覆盖的记录。"
                    icon={<Star className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
                  />
                )}
              </div>
            </div>
          ) : null}

          {tab === "files" ? (
            <>
              {isAdmin ? (
                <div className="mb-4">
                  <FileUpload
                    label="上传附件"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.xls,.xlsx,.txt"
                    maxSizeMb={20}
                    busy={pending}
                    busyText="正在上传…"
                    hint="支持 PDF、图片、Office 文档和文本，单个文件不超过 20 MB"
                    onUpload={uploadFile}
                  />
                </div>
              ) : null}
              {supplier.files.length ? (
                <div className="divide-y divide-slate-100">
                  {supplier.files.map((file: any) => (
                    <div key={file.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <div className="font-medium text-slate-800">{file.originalName}</div>
                        <div className="mt-1 text-xs text-slate-400">
                          {Math.ceil(Number(file.sizeBytes) / 1024)} KB · {formatDateTime(file.createdAt)}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button className="table-action text-brand-600 hover:text-brand-700" onClick={() => downloadFile(file.id)}>下载</button>
                        {isAdmin ? <button className="table-action-danger" onClick={() => deleteRelated(`/api/files/${file.id}`, "附件")}>删除</button> : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="暂无附件资料"
                  description="管理员上传的证照、协议和其他资料会显示在这里。"
                  icon={<Paperclip className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
                />
              )}
            </>
          ) : null}

          {tab === "audit" && isAdmin ? (
            auditLogs.length ? (
              <DataTable
                columns={
                  [
                    {
                      key: "createdAt",
                      header: "时间",
                      className: "whitespace-nowrap text-slate-500",
                      cell: (log: any) => formatDateTime(log.createdAt)
                    },
                    {
                      key: "actor",
                      header: "操作人",
                      cell: (log: any) => log.actor?.displayName ?? "系统"
                    },
                    {
                      key: "action",
                      header: "动作",
                      className: "font-mono text-xs",
                      cell: (log: any) => log.action
                    },
                    {
                      key: "changes",
                      header: "变更内容",
                      cell: (log: any) => (
                        <pre className="max-h-28 max-w-md overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-2 text-xs text-slate-600">
                          {JSON.stringify(log.changes, null, 2)}
                        </pre>
                      )
                    }
                  ] satisfies DataTableColumn<any>[]
                }
                rows={auditLogs}
                rowKey={(log) => String(log.id)}
                minWidth="760px"
                mobileCard={(log) => (
                  <div className="rounded-lg border border-slate-200 bg-white p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[13px] font-medium text-slate-800">
                          {log.actor?.displayName ?? "系统"}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-400">{log.action}</div>
                      </div>
                      <time className="shrink-0 text-[11px] text-slate-400">
                        {formatDateTime(log.createdAt)}
                      </time>
                    </div>
                    <pre className="mt-3 max-h-36 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-2 text-xs text-slate-600">
                      {JSON.stringify(log.changes, null, 2)}
                    </pre>
                  </div>
                )}
              />
            ) : (
              <EmptyState
                title="暂无变更记录"
                description="管理员对该供应商的写操作会记录在此。"
                icon={<History className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
              />
            )
          ) : null}
        </div>
      </div>
    </>
  );
}
