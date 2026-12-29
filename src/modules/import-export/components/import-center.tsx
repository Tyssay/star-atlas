"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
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
      <section className="panel p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-semibold text-slate-900">上传供应商 Excel</h2>
            <p className="mt-1 text-sm text-slate-500">
              支持 .xlsx、.xls、.csv，单文件不超过 10MB，单次最多 2000 行。先校验，再确认提交。
            </p>
          </div>
          <a className="btn-secondary" href="/api/import/suppliers">
            下载导入模板
          </a>
        </div>

        {message ? (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {message}
          </div>
        ) : null}
        {notice ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {notice}
          </div>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto]">
          <label className="block">
            <span className="label">选择导入文件</span>
            <input
              ref={inputRef}
              className="input"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setResult(null);
                setNotice("");
                setMessage("");
              }}
            />
          </label>
          <div className="flex items-end gap-2">
            <button type="button" className="btn-secondary" disabled={pending || !file} onClick={() => submit("validate")}>
              {pending ? "处理中…" : "校验文件"}
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={pending || !file || !result || result.validCount === 0}
              onClick={() => submit("commit")}
            >
              确认导入
            </button>
          </div>
        </div>
      </section>

      {result ? (
        <>
          <section className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="panel p-4">
              <div className="text-sm text-slate-500">总行数</div>
              <div className="mt-1 text-2xl font-semibold text-slate-900">{result.total}</div>
            </div>
            <div className="panel p-4">
              <div className="text-sm text-slate-500">校验通过</div>
              <div className="mt-1 text-2xl font-semibold text-emerald-700">{result.validCount}</div>
            </div>
            <div className="panel p-4">
              <div className="text-sm text-slate-500">校验失败</div>
              <div className="mt-1 text-2xl font-semibold text-red-700">{result.invalidCount}</div>
            </div>
            <div className="panel p-4">
              <div className="text-sm text-slate-500">疑似重复</div>
              <div className="mt-1 text-2xl font-semibold text-amber-700">{result.duplicateCount}</div>
            </div>
          </section>

          <section className="panel mt-5 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-slate-900">逐行校验结果</h2>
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
                      <th className="px-5 py-3">行号</th>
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
                      <tr key={row.rowNumber} className={row.valid ? "" : "bg-red-50/40"}>
                        <td className="table-cell pl-5 text-slate-500">{row.rowNumber}</td>
                        <td className="table-cell font-medium text-slate-800">{cell(row.data.supplier_code)}</td>
                        <td className="table-cell text-slate-700">{cell(row.data.name)}</td>
                        <td className="table-cell text-slate-500">{cell(row.data.primary_category_name)}</td>
                        <td className="table-cell text-slate-500">{cell(row.data.current_rating)}</td>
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
                            <ul className="list-inside list-disc space-y-0.5 text-xs text-red-600">
                              {row.errors.map((error) => (
                                <li key={error}>{error}</li>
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
