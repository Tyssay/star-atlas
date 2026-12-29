"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, EmptyState, Field } from "@/shared/components/ui";
import { formatDateTime, roleLabels } from "@/shared/lib/format";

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

export function UserManager({ users, currentUserId }: { users: UserRow[]; currentUserId: string }) {
  const router = useRouter();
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
    if (nextStatus === "disabled" && !window.confirm(`确认禁用用户 ${user.username}？`)) return;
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

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-500">共 {users.length} 个账号。禁用或降级最后一个有效管理员会被拒绝。</div>
        <button type="button" className="btn-primary" onClick={() => setCreateOpen((open) => !open)}>
          {createOpen ? "收起" : "新增用户"}
        </button>
      </div>

      {message ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {message}
        </div>
      ) : null}
      {notice ? (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      ) : null}

      {createOpen ? (
        <form className="panel mb-5 p-5" onSubmit={submitCreate}>
          <h2 className="mb-4 font-semibold text-slate-900">新增用户</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
            <Field label="角色" error={errors.role}>
              <select
                className="input"
                value={createForm.role}
                onChange={(event) => setCreateForm({ ...createForm, role: event.target.value })}
              >
                <option value="user">普通用户</option>
                <option value="admin">管理员</option>
              </select>
            </Field>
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

      <section className="panel overflow-hidden">
        {users.length === 0 ? (
          <EmptyState title="暂无用户" description="点击“新增用户”创建管理员或普通用户。" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">用户名</th>
                  <th className="px-3 py-3">显示名称</th>
                  <th className="px-3 py-3">角色</th>
                  <th className="px-3 py-3">状态</th>
                  <th className="px-3 py-3">最近登录</th>
                  <th className="px-5 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="align-top">
                    <td className="table-cell pl-5">
                      <div className="font-medium text-slate-800">
                        {user.username}
                        {user.id === currentUserId ? <span className="ml-2 text-xs text-slate-400">（当前用户）</span> : null}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">创建于 {formatDateTime(user.createdAt)}</div>
                    </td>
                    <td className="table-cell">
                      {editingId === user.id ? (
                        <input
                          className="input"
                          value={editForm.displayName}
                          onChange={(event) => setEditForm({ ...editForm, displayName: event.target.value })}
                        />
                      ) : (
                        <span className="text-slate-700">{user.displayName}</span>
                      )}
                    </td>
                    <td className="table-cell">
                      {editingId === user.id ? (
                        <select
                          className="input"
                          value={editForm.role}
                          onChange={(event) => setEditForm({ ...editForm, role: event.target.value })}
                        >
                          <option value="user">普通用户</option>
                          <option value="admin">管理员</option>
                        </select>
                      ) : (
                        <Badge tone={user.role === "admin" ? "medium" : "inactive"}>
                          {roleLabels[user.role] ?? user.role}
                        </Badge>
                      )}
                    </td>
                    <td className="table-cell">
                      <Badge tone={user.status === "active" ? "active" : "inactive"}>
                        {user.status === "active" ? "启用" : "禁用"}
                      </Badge>
                    </td>
                    <td className="table-cell text-slate-500">{formatDateTime(user.lastLoginAt)}</td>
                    <td className="table-cell pr-5">
                      <div className="flex flex-wrap justify-end gap-2">
                        {editingId === user.id ? (
                          <>
                            <button
                              type="button"
                              className="rounded-md px-2 py-1 text-sm text-brand-600 hover:bg-brand-50"
                              disabled={pending}
                              onClick={() => submitEdit(user)}
                            >
                              保存
                            </button>
                            <button
                              type="button"
                              className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
                              onClick={() => setEditingId("")}
                            >
                              取消
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="rounded-md px-2 py-1 text-sm text-brand-600 hover:bg-brand-50"
                              onClick={() => startEdit(user)}
                            >
                              编辑
                            </button>
                            <button
                              type="button"
                              className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
                              onClick={() => startReset(user)}
                            >
                              重置密码
                            </button>
                            <button
                              type="button"
                              className={`rounded-md px-2 py-1 text-sm ${
                                user.status === "active"
                                  ? "text-red-600 hover:bg-red-50"
                                  : "text-emerald-700 hover:bg-emerald-50"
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
                            className="rounded-md px-2 py-1 text-sm text-brand-600 hover:bg-brand-50"
                            disabled={pending}
                            onClick={() => submitReset(user)}
                          >
                            确认
                          </button>
                          <button
                            type="button"
                            className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
                            onClick={() => setResetId("")}
                          >
                            取消
                          </button>
                        </div>
                      ) : null}
                      {resetId === user.id && errors.password ? (
                        <div className="mt-1 text-right text-xs text-red-600">{errors.password}</div>
                      ) : null}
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
