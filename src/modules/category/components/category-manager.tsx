"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, EmptyState, Field } from "@/shared/components/ui";

export interface CategoryRow {
  id: string;
  code: string;
  name: string;
  parentId: string | null;
  parent: { id: string; name: string } | null;
  sortOrder: number;
  isActive: boolean;
  _count: { supplierRels: number; children: number };
}

const emptyForm = {
  id: "",
  code: "",
  name: "",
  parentId: "",
  sortOrder: "0",
  isActive: true
};

function depthOf(category: CategoryRow, byId: Map<string, CategoryRow>) {
  let depth = 0;
  let cursor = category.parentId;
  const seen = new Set<string>();
  while (cursor && !seen.has(cursor)) {
    seen.add(cursor);
    depth += 1;
    cursor = byId.get(cursor)?.parentId ?? null;
  }
  return depth;
}

export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [formOpen, setFormOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const byId = new Map(categories.map((category) => [category.id, category]));

  function startCreate() {
    setForm(emptyForm);
    setErrors({});
    setMessage("");
    setFormOpen(true);
  }

  function startEdit(category: CategoryRow) {
    setForm({
      id: category.id,
      code: category.code,
      name: category.name,
      parentId: category.parentId ?? "",
      sortOrder: String(category.sortOrder),
      isActive: category.isActive
    });
    setErrors({});
    setMessage("");
    setFormOpen(true);
  }

  async function request(url: string, method: string, body: unknown) {
    setPending(true);
    setErrors({});
    setMessage("");
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setErrors(result?.error?.fields ?? {});
        setMessage(result?.error?.message ?? "操作失败");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setMessage("无法连接服务，请稍后重试");
      return false;
    } finally {
      setPending(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      code: form.code.trim(),
      name: form.name.trim(),
      parentId: form.parentId ? Number(form.parentId) : null,
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive
    };
    const success = form.id
      ? await request("/api/categories", "PATCH", { id: Number(form.id), ...payload })
      : await request("/api/categories", "POST", payload);
    if (success) {
      setFormOpen(false);
      setForm(emptyForm);
    }
  }

  async function toggleActive(category: CategoryRow) {
    await request("/api/categories", "PATCH", {
      id: Number(category.id),
      isActive: !category.isActive
    });
  }

  async function remove(category: CategoryRow) {
    if (!window.confirm(`确认删除分类“${category.name}”？`)) return;
    await request("/api/categories", "DELETE", { id: Number(category.id) });
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-500">共 {categories.length} 个分类，支持多级层级、启停与排序。</div>
        <button type="button" className="btn-primary" onClick={startCreate}>
          新增分类
        </button>
      </div>

      {message ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {message}
        </div>
      ) : null}

      {formOpen ? (
        <form className="panel mb-5 p-5" onSubmit={submit}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">{form.id ? "编辑分类" : "新增分类"}</h2>
            <button type="button" className="text-sm text-slate-500 hover:text-slate-700" onClick={() => setFormOpen(false)}>
              收起
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <Field label="分类编码 *" error={errors.code}>
              <input
                className="input"
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value })}
                required
                maxLength={30}
              />
            </Field>
            <Field label="分类名称 *" error={errors.name}>
              <input
                className="input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                maxLength={100}
              />
            </Field>
            <Field label="上级分类" error={errors.parentId}>
              <select
                className="input"
                value={form.parentId}
                onChange={(event) => setForm({ ...form, parentId: event.target.value })}
              >
                <option value="">无（顶级分类）</option>
                {categories
                  .filter((category) => category.id !== form.id)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="排序值" error={errors.sortOrder}>
              <input
                className="input"
                type="number"
                min={0}
                max={9999}
                value={form.sortOrder}
                onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
              />
            </Field>
            <div className="flex items-end gap-3">
              <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
                />
                启用
              </label>
              <button type="submit" className="btn-primary" disabled={pending}>
                {pending ? "保存中…" : "保存"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      <section className="panel overflow-hidden">
        {categories.length === 0 ? (
          <EmptyState title="暂无分类" description="点击“新增分类”创建第一个供应商分类。" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">分类</th>
                  <th className="px-3 py-3">编码</th>
                  <th className="px-3 py-3">上级分类</th>
                  <th className="px-3 py-3">排序</th>
                  <th className="px-3 py-3">供应商数</th>
                  <th className="px-3 py-3">状态</th>
                  <th className="px-5 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="table-cell pl-5">
                      <span
                        className="font-medium text-slate-800"
                        style={{ paddingLeft: depthOf(category, byId) * 18 }}
                      >
                        {depthOf(category, byId) > 0 ? "└ " : ""}
                        {category.name}
                      </span>
                    </td>
                    <td className="table-cell text-slate-500">{category.code}</td>
                    <td className="table-cell text-slate-500">{category.parent?.name ?? "—"}</td>
                    <td className="table-cell text-slate-500">{category.sortOrder}</td>
                    <td className="table-cell text-slate-500">{category._count.supplierRels}</td>
                    <td className="table-cell">
                      <Badge tone={category.isActive ? "active" : "inactive"}>
                        {category.isActive ? "启用" : "停用"}
                      </Badge>
                    </td>
                    <td className="table-cell pr-5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          className="rounded-md px-2 py-1 text-sm text-brand-600 hover:bg-brand-50"
                          onClick={() => startEdit(category)}
                        >
                          编辑
                        </button>
                        <button
                          type="button"
                          className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
                          disabled={pending}
                          onClick={() => toggleActive(category)}
                        >
                          {category.isActive ? "停用" : "启用"}
                        </button>
                        <button
                          type="button"
                          className="rounded-md px-2 py-1 text-sm text-red-600 hover:bg-red-50"
                          disabled={pending}
                          onClick={() => remove(category)}
                        >
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
