"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoaderCircle, LogIn } from "lucide-react";
import { Field } from "@/shared/components/ui";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      const payload = await response.json();
      if (!response.ok) {
        setError(payload?.error?.message ?? "登录失败，请稍后重试");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("无法连接服务，请检查网络后重试");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-7 space-y-4" onSubmit={submit}>
      <Field label="用户名">
        <input
          className="input"
          name="username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="请输入用户名"
          required
        />
      </Field>
      <Field label="密码">
        <input
          className="input"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="请输入密码"
          required
        />
      </Field>
      {error ? (
        <div className="notice-error" role="alert">
          {error}
        </div>
      ) : null}
      <button className="btn-primary w-full" type="submit" disabled={pending} aria-busy={pending}>
        {pending ? (
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
        )}
        {pending ? "正在登录…" : "进入工作区"}
      </button>
    </form>
  );
}
