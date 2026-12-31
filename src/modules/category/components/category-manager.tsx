"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Plus, Tags } from "lucide-react";
import {
  DataTable,
  ListPanel,
  type DataTableColumn
} from "@/shared/components/data-table";
import { useConfirm } from "@/shared/components/confirm-dialog";
import { Dialog } from "@/shared/components/dialog";
import { SelectField } from "@/shared/components/form-controls";
import { RefreshButton } from "@/shared/components/refresh-button";
import { Pagination } from "@/shared/components/pagination";
import { useToast } from "@/shared/components/toast";
import { Badge, EmptyState, Field } from "@/shared/components/ui";
import {
  buildListPageHref,
  clampPage,
  LIST_PAGE_SIZES
} from "@/shared/lib/list-pagination";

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

export function CategoryManager({
  categories,
  page,
  pageSize
}: {
  categories: CategoryRow[];
  page: number;
  pageSize: number;
}) {
  const router = useRouter();
  const confirmAction = useConfirm();
  const { showToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(emptyForm);
  const [formOpen, setFormOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const byId = new Map(categories.map((category) => [category.id, category]));
  const totalPages = Math.max(1, Math.ceil(categories.length / pageSize));
  const currentPage = clampPage(page, totalPages);
  const visibleCategories = categories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function startCreate() {
    setForm(emptyForm);
    setErrors({});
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
    setFormOpen(true);
  }

  function closeForm() {
    if (pending) return;
    setFormOpen(false);
    setForm(emptyForm);
    setErrors({});
  }

  async function request(
    url: string,
    method: string,
    body: unknown,
    successTitle: string
  ) {
    setPending(true);
    setErrors({});
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        setErrors(result?.error?.fields ?? {});
        showToast({
          type: "error",
          title: "分类操作失败",
          description: result?.error?.message ?? "操作失败，请稍后重试",
          duration: 6000
        });
        return false;
      }
      showToast({ type: "success", title: successTitle });
      router.refresh();
      return true;
    } catch {
      showToast({
        type: "error",
        title: "分类操作失败",
        description: "无法连接服务，请稍后重试",
        duration: 6000
      });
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
      ? await request(
          "/api/categories",
          "PATCH",
          { id: Number(form.id), ...payload },
          "分类已更新"
        )
      : await request("/api/categories", "POST", payload, "分类已创建");
    if (success) {
      closeForm();
    }
  }

  async function toggleActive(category: CategoryRow) {
    await request(
      "/api/categories",
      "PATCH",
      {
        id: Number(category.id),
        isActive: !category.isActive
      },
      category.isActive ? "分类已停用" : "分类已启用"
    );
  }

  async function remove(category: CategoryRow) {
    const confirmed = await confirmAction({
      title: "删除分类",
      description: `确认删除分类“${category.name}”？此操作不可撤销。`,
      confirmTone: "danger"
    });
    if (!confirmed) return;
    await request("/api/categories", "DELETE", { id: Number(category.id) }, "分类已删除");
  }

  const columns: DataTableColumn<CategoryRow>[] = [
    {
      key: "name",
      width: "27%",
      header: "分类",
      truncate: true,
      cell: (category) => {
        const depth = depthOf(category, byId);
        return (
          <span className="font-medium text-slate-800" style={{ paddingLeft: depth * 18 }}>
            {depth > 0 ? "└ " : ""}
            {category.name}
          </span>
        );
      }
    },
    {
      key: "code",
      width: "16%",
      header: "编码",
      className: "text-slate-500",
      truncate: true,
      cell: (category) => category.code
    },
    {
      key: "parent",
      width: "16%",
      header: "上级分类",
      className: "text-slate-500",
      truncate: true,
      cell: (category) => category.parent?.name ?? "—"
    },
    {
      key: "sortOrder",
      width: "7%",
      header: "排序",
      className: "tabular-nums text-slate-500",
      cell: (category) => category.sortOrder
    },
    {
      key: "suppliers",
      width: "10%",
      header: "供应商数",
      className: "tabular-nums text-slate-500",
      cell: (category) => category._count.supplierRels
    },
    {
      key: "status",
      width: "8%",
      header: "状态",
      cell: (category) => (
        <Badge tone={category.isActive ? "active" : "inactive"}>
          {category.isActive ? "启用" : "停用"}
        </Badge>
      )
    },
    {
      key: "actions",
      width: "16%",
      header: "操作",
      headerClassName: "text-right",
      cell: (category) => (
        <div className="flex justify-end gap-1">
          <button type="button" className="table-action" onClick={() => startEdit(category)}>
            编辑
          </button>
          <button
            type="button"
            className="table-action-muted"
            disabled={pending}
            onClick={() => toggleActive(category)}
          >
            {category.isActive ? "停用" : "启用"}
          </button>
          <button
            type="button"
            className="table-action-danger"
            disabled={pending}
            onClick={() => remove(category)}
          >
            删除
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="text-[13px] text-slate-500">共 {categories.length} 个分类，支持多级层级、启停与排序。</div>
        <div className="flex items-center gap-1.5">
          <RefreshButton className="btn-secondary" />
          <button type="button" className="btn-primary" onClick={startCreate}>
            <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            新增分类
          </button>
        </div>
      </div>

      <Dialog
        open={formOpen}
        title={form.id ? "编辑分类" : "新增分类"}
        description={
          form.id
            ? "调整分类信息后保存，分类层级和启停状态会立即更新。"
            : "填写分类基本信息，可同时指定上级分类、排序和启用状态。"
        }
        onClose={closeForm}
        onConfirm={() => formRef.current?.requestSubmit()}
        pending={pending}
      >
        <form ref={formRef} onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="分类编码 *" error={errors.code}>
              <input
                className="input"
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value })}
                required
                maxLength={30}
                autoComplete="off"
              />
            </Field>
            <Field label="分类名称 *" error={errors.name}>
              <input
                className="input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                maxLength={100}
                autoComplete="off"
              />
            </Field>
            <SelectField
              label="上级分类"
              error={errors.parentId}
              value={form.parentId}
              onChange={(value) => setForm({ ...form, parentId: value })}
              options={[
                { value: "", label: "无（顶级分类）" },
                ...categories
                  .filter((category) => category.id !== form.id)
                  .map((category) => ({ value: category.id, label: category.name }))
              ]}
            />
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
            <label className="flex items-center justify-between gap-4 rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 sm:col-span-2">
              <span>
                <span className="block text-[13px] font-medium text-slate-700">启用分类</span>
                <span className="mt-0.5 block text-xs text-slate-400">保存后可在分类选择中使用</span>
              </span>
              <input
                type="checkbox"
                className="h-4 w-4 shrink-0 rounded border-slate-300"
                checked={form.isActive}
                onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              />
            </label>
          </div>
        </form>
      </Dialog>

      <ListPanel
        footer={
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            total={categories.length}
            pageSize={pageSize}
            pageSizeOptions={LIST_PAGE_SIZES.map((size) => ({
              value: size,
              label: `${size} 条/页`,
              href: buildListPageHref("/categories", 1, size)
            }))}
            hrefForPage={(nextPage) =>
              buildListPageHref("/categories", nextPage, pageSize)
            }
            jump={{
              action: "/categories",
              params: pageSize === 20 ? {} : { pageSize }
            }}
          />
        }
      >
        <DataTable
          columns={columns}
          rows={visibleCategories}
          rowKey={(category) => category.id}
          minWidth="820px"
          empty={
            <EmptyState
              title="暂无分类"
              description="点击“新增分类”创建第一个供应商分类。"
              icon={<Tags className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
            />
          }
        />
      </ListPanel>
    </div>
  );
}
