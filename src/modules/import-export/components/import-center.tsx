"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  LoaderCircle
} from "lucide-react";
import { Badge, EmptyState } from "@/shared/components/ui";

interface ValidatedRow {
  rowNumber: number;
  data: Record<string, unknown>;
  errors: string[];
  duplicate: boolean;
  valid: boolean;
}

interface ImportResult {
  total: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  rows: ValidatedRow[];
  importedCount?: number;
}

function cell(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) return value.slice(0, 10);
  return String(value);
}

export function ImportCenter() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(mode: "validate" | "commit") {
    if (!file) {
      setMessage("请先选择导入文件");
      return;
    }
    if (mode === "commit" && !window.confirm("确认将校验通过的行写入数据库？")) return;
    setPending(true);
    setMessage("");
    setNotice("");
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("mode", mode);
      const response = await fetch("/api/import/suppliers", { method: "POST", body: form });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setMessage(body?.error?.message ?? "导入失败");
        return;
      }
      setResult(body.data as ImportResult);
      if (mode === "commit") {
        setNotice(`导入完成：成功写入 ${body.data.importedCount ?? 0} 条，跳过 ${body.data.invalidCount ?? 0} 条。`);
        setFile(null);
        if (inputRef.current) inputRef.current.value = "";
        router.refresh();
      } else {
        setNotice("校验完成，请检查下方结果后确认导入。");
      }
    } catch {
      setMessage("无法连接服务，请稍后重试");
    } finally {
      setPending(false);
    }
  }

  const previewRows = result?.rows.slice(0, 200) ?? [];

  return (
    <>
      <section className="panel overflow-hidden">
        <div className="panel-header">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-brand-100 bg-brand-50 text-brand-700">
              <FileSpreadsheet className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div>
              <h2 className="section-title">上传供应商 Excel</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
                支持 .xlsx、.xls、.csv，单文件不超过 10&nbsp;MB，单次最多 2000 行。先校验，再确认提交。
              </p>
            </div>
          </div>
          <a className="btn-secondary" href="/api/import/suppliers">
            <Download className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            下载导入模板
          </a>
        </div>

        <div className="p-5">
          <div aria-live="polite">
            {message ? (
              <div className="notice-error flex items-start gap-2.5" role="alert">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span>{message}</span>
              </div>
            ) : null}
            {notice ? (
              <div className="notice-success flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                <span>{notice}</span>
              </div>
            ) : null}
          </div>

          <div className={`grid gap-4 md:grid-cols-[1fr_auto] ${message || notice ? "mt-4" : ""}`}>
            <label className="block">
              <span className="label">选择导入文件</span>
              <input
                ref={inputRef}
                className="input file:mr-3 file:cursor-pointer file:rounded-sm file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-700"
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setResult(null);
                  setNotice("");
                  setMessage("");
                }}
              />
              {file ? (
                <span className="mt-1.5 block truncate text-xs text-slate-500">
                  已选择：{file.name}（{(file.size / 1024 / 1024).toFixed(2)}&nbsp;MB）
                </span>
              ) : null}
            </label>
            <div className="flex flex-wrap items-end gap-2">
              <button
                type="button"
                className="btn-secondary"
                disabled={pending || !file}
                aria-busy={pending}
                onClick={() => submit("validate")}
              >
                {pending ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.8} aria-hidden="true" />
                ) : null}
                {pending ? "处理中…" : "校验文件"}
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={pending || !file || !result || result.validCount === 0}
                aria-busy={pending}
                onClick={() => submit("commit")}
              >
                确认导入
              </button>
            </div>
          </div>

          <ol className="mt-5 flex flex-wrap gap-x-7 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <li>
              <span className="mr-1.5 font-semibold tabular-nums text-brand-700">01</span>
              下载模板并填写数据
            </li>
            <li>
              <span className="mr-1.5 font-semibold tabular-nums text-brand-700">02</span>
              上传文件并逐行校验
            </li>
            <li>
              <span className="mr-1.5 font-semibold tabular-nums text-brand-700">03</span>
              确认后将有效行写入同一事务
            </li>
          </ol>
        </div>
      </section>

      {result ? (
        <>
          <section
            className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 lg:grid-cols-4"
            aria-label="导入校验汇总"
          >
            {[
              { label: "总行数", hint: "文件中全部数据行", value: result.total, accent: "text-slate-900" },
              { label: "校验通过", hint: "可写入数据库", value: result.validCount, accent: "text-emerald-700" },
              { label: "校验失败", hint: "需修正后重新上传", value: result.invalidCount, accent: "text-red-700" },
              { label: "疑似重复", hint: "与现有档案匹配", value: result.duplicateCount, accent: "text-amber-700" }
            ].map((metric) => (
              <div key={metric.label} className="bg-white px-5 py-4">
                <div className="text-xs font-medium text-slate-500">{metric.label}</div>
                <div className={`mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums ${metric.accent}`}>
                  {metric.value}
                </div>
                <div className="mt-1.5 text-[11px] text-slate-400">{metric.hint}</div>
              </div>
            ))}
          </section>

          <section className="panel mt-5 overflow-hidden">
            <div className="panel-header items-center">
              <div>
                <h2 className="section-title">逐行校验结果</h2>
                <p className="mt-1 text-xs text-slate-500">共 {result.rows.length} 行</p>
              </div>
              {result.rows.length > previewRows.length ? (
                <span className="text-xs text-slate-400">仅展示前 {previewRows.length} 行，共 {result.rows.length} 行</span>
              ) : null}
            </div>
            {previewRows.length === 0 ? (
              <EmptyState title="没有数据行" description="文件中没有可展示的数据行。" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-sm">
                  <thead className="table-head">
                    <tr>
                      <th className="px-5 py-3 text-right">行号</th>
                      <th className="px-3 py-3">供应商编号</th>
                      <th className="px-3 py-3">供应商名称</th>
                      <th className="px-3 py-3">主营分类</th>
                      <th className="px-3 py-3">星级</th>
                      <th className="px-3 py-3">状态</th>
                      <th className="px-5 py-3">校验信息</th>
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row) => (
                      <tr
                        key={row.rowNumber}
                        className={`transition-colors ${
                          row.valid ? "hover:bg-brand-50/50" : "bg-red-50/40 hover:bg-red-50/70"
                        }`}
                      >
                        <td className="table-cell pl-5 text-right tabular-nums text-slate-400">{row.rowNumber}</td>
                        <td className="table-cell font-mono text-[13px] font-medium text-slate-800">
                          {cell(row.data.supplier_code)}
                        </td>
                        <td className="table-cell text-slate-700">{cell(row.data.name)}</td>
                        <td className="table-cell text-slate-500">{cell(row.data.primary_category_name)}</td>
                        <td className="table-cell tabular-nums text-slate-500">{cell(row.data.current_rating)}</td>
                        <td className="table-cell">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge tone={row.valid ? "active" : "high"}>{row.valid ? "通过" : "失败"}</Badge>
                            {row.duplicate ? <Badge tone="medium">疑似重复</Badge> : null}
                          </div>
                        </td>
                        <td className="table-cell pr-5">
                          {row.errors.length === 0 ? (
                            <span className="text-slate-400">—</span>
                          ) : (
                            <ul className="space-y-0.5 text-xs text-red-700">
                              {row.errors.map((error) => (
                                <li key={error} className="flex items-start gap-1.5">
                                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" strokeWidth={2} aria-hidden="true" />
                                  <span>{error}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}
