"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button type="button" className="text-sm text-slate-500 hover:text-slate-900" onClick={logout} disabled={pending}>
      {pending ? "正在退出…" : "退出登录"}
    </button>
  );
}
