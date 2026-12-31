"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { UserPlus, UsersRound } from "lucide-react";
import { useConfirm } from "@/shared/components/confirm-dialog";
import {
  DataTable,
  ListPanel,
  type DataTableColumn
} from "@/shared/components/data-table";
import { SelectField } from "@/shared/components/form-controls";
import { RefreshButton } from "@/shared/components/refresh-button";
import { Pagination } from "@/shared/components/pagination";
import { Select } from "@/shared/components/select";
import { SortableHeaderButton } from "@/shared/components/sortable-header";
import { Badge, EmptyState, Field } from "@/shared/components/ui";
import { formatDateTime, roleLabels } from "@/shared/lib/format";
import {
  buildListPageHref,
  clampPage,
  LIST_PAGE_SIZES
} from "@/shared/lib/list-pagination";

export interface UserRow {
  id: string;
  username: string;
  displayName: string;
  role: string;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
}

const emptyCreate = { username: "", displayName: "", role: "user", password: "" };

const ROLE_OPTIONS = [
  { value: "user", label: "普通用户" },
  { value: "admin", label: "管理员" }
];

type UserSortKey = "username" | "role" | "lastLoginAt";

const userCollator = new Intl.Collator("zh-CN", {
  numeric: true,
  sensitivity: "base"
});

export function UserManager({
  users,
  currentUserId,
  page,
  pageSize
}: {
  users: UserRow[];
  currentUserId: string;
  page: number;
  pageSize: number;
}) {
  const router = useRouter();
  const confirmAction = useConfirm();
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(emptyCreate);
  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({ displayName: "", role: "user" });
  const [resetId, setResetId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sortBy, setSortBy] = useState<UserSortKey | "">("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  async function request(url: string, method: string, body: unknown, successText: string) {
    setPending(true);
    setErrors({});
    setMessage("");
    setNotice("");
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
      setNotice(successText);
      router.refresh();
      return true;
    } catch {
      setMessage("无法连接服务，请稍后重试");
      return false;
    } finally {
      setPending(false);
    }
  }

  async function submitCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const success = await request("/api/users", "POST", createForm, "用户已创建");
    if (success) {
      setCreateForm(emptyCreate);
      setCreateOpen(false);
    }
  }

  function startEdit(user: UserRow) {
    setResetId("");
    setEditingId(user.id);
    setEditForm({ displayName: user.displayName, role: user.role });
    setMessage("");
    setErrors({});
  }

  async function submitEdit(user: UserRow) {
    const success = await request(
      `/api/users/${user.id}`,
      "PATCH",
      { displayName: editForm.displayName.trim(), role: editForm.role },
      `已更新 ${user.username}`
    );
    if (success) setEditingId("");
  }

  async function toggleStatus(user: UserRow) {
    const nextStatus = user.status === "active" ? "disabled" : "active";
    if (nextStatus === "disabled") {
      const confirmed = await confirmAction({
        title: "禁用用户",
        description: `确认禁用用户 ${user.username}？禁用后该用户将无法登录。`,
        confirmTone: "danger"
      });
      if (!confirmed) return;
    }
    await request(
      `/api/users/${user.id}`,
      "PATCH",
      { status: nextStatus },
      nextStatus === "active" ? `已启用 ${user.username}` : `已禁用 ${user.username}`
    );
  }

  function startReset(user: UserRow) {
    setEditingId("");
    setResetId(user.id);
    setNewPassword("");
    setMessage("");
    setErrors({});
  }

  async function submitReset(user: UserRow) {
    if (newPassword.length < 10) {
      setErrors({ password: "密码至少 10 个字符" });
      return;
    }
    const success = await request(
      `/api/users/${user.id}`,
      "PATCH",
      { password: newPassword },
      `已重置 ${user.username} 的密码`
    );
    if (success) {
      setResetId("");
      setNewPassword("");
    }
  }

  const sortedUsers = useMemo(() => {
    if (!sortBy) return users;
    return [...users].sort((left, right) => {
      const leftValue =
        sortBy === "username"
          ? left.username
          : sortBy === "role"
            ? roleLabels[left.role] ?? left.role
            : left.lastLoginAt ?? "";
      const rightValue =
        sortBy === "username"
          ? right.username
          : sortBy === "role"
            ? roleLabels[right.role] ?? right.role
            : right.lastLoginAt ?? "";
      const result = userCollator.compare(leftValue, rightValue);
      return sortOrder === "asc" ? result : -result;
    });
  }, [sortBy, sortOrder, users]);
  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / pageSize));
  const currentPage = clampPage(page, totalPages);
  const visibleUsers = sortedUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function toggleSort(key: UserSortKey) {
    if (sortBy === key) {
      setSortOrder((order) => (order === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(key);
    setSortOrder(key === "lastLoginAt" ? "desc" : "asc");
  }

  const sortDirection = (key: UserSortKey) =>
    sortBy === key ? sortOrder : undefined;

  const columns: DataTableColumn<UserRow>[] = [
    {
      key: "username",
      header: (
        <SortableHeaderButton
          label="用户名"
          direction={sortDirection("username")}
          onClick={() => toggleSort("username")}
        />
      ),
      sortDirection: sortDirection("username"),
      cell: (user) => (
        <>
          <div className="font-medium text-slate-800">
            {user.username}
            {user.id === currentUserId ? (
              <span className="ml-2 text-xs text-slate-400">（当前用户）</span>
            ) : null}
          </div>
          <div className="mt-0.5 text-xs tabular-nums text-slate-400">
            创建于 {formatDateTime(user.createdAt)}
          </div>
        </>
      )
    },
    {
      key: "displayName",
      header: "显示名称",
      cell: (user) =>
        editingId === user.id ? (
          <input
            className="input"
            value={editForm.displayName}
            onChange={(event) => setEditForm({ ...editForm, displayName: event.target.value })}
          />
        ) : (
          <span className="text-slate-700">{user.displayName}</span>
        )
    },
    {
      key: "role",
      cardLabel: "角色",
      header: (
        <SortableHeaderButton
          label="角色"
          direction={sortDirection("role")}
          onClick={() => toggleSort("role")}
        />
      ),
      sortDirection: sortDirection("role"),
      cell: (user) =>
        editingId === user.id ? (
          <Select
            aria-label="角色"
            className="min-w-[104px]"
            value={editForm.role}
            onChange={(value) => setEditForm({ ...editForm, role: value })}
            options={ROLE_OPTIONS}
          />
        ) : (
          <Badge tone={user.role === "admin" ? "medium" : "inactive"}>
            {roleLabels[user.role] ?? user.role}
          </Badge>
        )
    },
    {
      key: "status",
      header: "状态",
      cell: (user) => (
        <Badge tone={user.status === "active" ? "active" : "inactive"}>
          {user.status === "active" ? "启用" : "禁用"}
        </Badge>
      )
    },
    {
      key: "lastLoginAt",
      cardLabel: "最近登录",
      header: (
        <SortableHeaderButton
          label="最近登录"
          direction={sortDirection("lastLoginAt")}
          onClick={() => toggleSort("lastLoginAt")}
        />
      ),
      sortDirection: sortDirection("lastLoginAt"),
      className: "whitespace-nowrap tabular-nums text-slate-500",
      cell: (user) => formatDateTime(user.lastLoginAt)
    },
    {
      key: "actions",
      header: "操作",
      headerClassName: "text-right",
      cell: (user) => (
        <>
          <div className="flex flex-wrap justify-end gap-1">
            {editingId === user.id ? (
              <>
                <button
                  type="button"
                  className="table-action"
                  disabled={pending}
                  onClick={() => submitEdit(user)}
                >
                  保存
                </button>
                <button type="button" className="table-action-muted" onClick={() => setEditingId("")}>
                  取消
                </button>
              </>
            ) : (
              <>
                <button type="button" className="table-action" onClick={() => startEdit(user)}>
                  编辑
                </button>
                <button type="button" className="table-action-muted" onClick={() => startReset(user)}>
                  重置密码
                </button>
                <button
                  type="button"
                  className={`table-action ${
                    user.status === "active"
                      ? "text-red-600 hover:bg-red-50 hover:text-red-700"
                      : "text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                  disabled={pending}
                  onClick={() => toggleStatus(user)}
                >
                  {user.status === "active" ? "禁用" : "启用"}
                </button>
              </>
            )}
          </div>
          {resetId === user.id ? (
            <div className="mt-2 flex items-center justify-end gap-2">
              <input
                className="input max-w-56"
                type="password"
                placeholder="新密码（至少 10 位）"
                value={newPassword}
                autoComplete="new-password"
                onChange={(event) => setNewPassword(event.target.value)}
              />
              <button
                type="button"
                className="table-action"
                disabled={pending}
                onClick={() => submitReset(user)}
              >
                确认
              </button>
              <button type="button" className="table-action-muted" onClick={() => setResetId("")}>
                取消
              </button>
            </div>
          ) : null}
          {resetId === user.id && errors.password ? (
            <div className="mt-1 text-right text-xs text-red-600">{errors.password}</div>
          ) : null}
        </>
      )
    }
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="text-[13px] text-slate-500">共 {users.length} 个账号。禁用或降级最后一个有效管理员会被拒绝。</div>
        <div className="flex items-center gap-1.5">
          <RefreshButton className="btn-secondary" />
          <button type="button" className="btn-primary" onClick={() => setCreateOpen((open) => !open)}>
            <UserPlus className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
            {createOpen ? "收起" : "新增用户"}
          </button>
        </div>
      </div>

      {message ? (
        <div className="notice-error mb-4 shrink-0" role="alert">
          {message}
        </div>
      ) : null}
      {notice ? (
        <div className="notice-success mb-4 shrink-0" role="status">
          {notice}
        </div>
      ) : null}

      {createOpen ? (
        <form className="panel mb-4 shrink-0 p-4 sm:p-5" onSubmit={submitCreate}>
          <h2 className="section-title mb-4">新增用户</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Field label="用户名 *" error={errors.username}>
              <input
                className="input"
                value={createForm.username}
                onChange={(event) => setCreateForm({ ...createForm, username: event.target.value })}
                required
                minLength={3}
                maxLength={50}
                placeholder="字母、数字、._-"
              />
            </Field>
            <Field label="显示名称 *" error={errors.displayName}>
              <input
                className="input"
                value={createForm.displayName}
                onChange={(event) => setCreateForm({ ...createForm, displayName: event.target.value })}
                required
                maxLength={50}
              />
            </Field>
            <SelectField
              label="角色"
              error={errors.role}
              value={createForm.role}
              onChange={(value) => setCreateForm({ ...createForm, role: value })}
              options={ROLE_OPTIONS}
            />
            <Field label="初始密码 *" error={errors.password}>
              <input
                className="input"
                type="password"
                value={createForm.password}
                onChange={(event) => setCreateForm({ ...createForm, password: event.target.value })}
                required
                minLength={10}
                autoComplete="new-password"
              />
            </Field>
          </div>
          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn-primary" disabled={pending}>
              {pending ? "保存中…" : "创建用户"}
            </button>
          </div>
        </form>
      ) : null}

      <ListPanel
        footer={
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            total={sortedUsers.length}
            pageSize={pageSize}
            pageSizeOptions={LIST_PAGE_SIZES.map((size) => ({
              value: size,
              label: `${size} 条/页`,
              href: buildListPageHref("/users", 1, size)
            }))}
            hrefForPage={(nextPage) => buildListPageHref("/users", nextPage, pageSize)}
            jump={{
              action: "/users",
              params: pageSize === 20 ? {} : { pageSize }
            }}
          />
        }
      >
        <DataTable
          columns={columns}
          rows={visibleUsers}
          rowKey={(user) => user.id}
          rowClassName={() => "align-top transition-colors hover:bg-slate-50/80"}
          minWidth="900px"
          empty={
            <EmptyState
              title="暂无用户"
              description="点击“新增用户”创建管理员或普通用户。"
              icon={<UsersRound className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />}
            />
          }
        />
      </ListPanel>
    </div>
  );
}
