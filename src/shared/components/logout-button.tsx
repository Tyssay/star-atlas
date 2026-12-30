"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";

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
    <button type="button" className="btn-quiet" onClick={logout} disabled={pending}>
      <LogOut className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      <span className="hidden sm:inline">{pending ? "正在退出…" : "退出登录"}</span>
      <span className="sr-only sm:hidden">{pending ? "正在退出" : "退出登录"}</span>
    </button>
  );
}
