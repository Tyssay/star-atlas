"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RefreshCw } from "lucide-react";

export function RefreshButton({
  label = "刷新",
  className = "btn-secondary btn-xs"
}: {
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className={className}
      disabled={pending}
      aria-label="刷新列表数据"
      onClick={() => startTransition(() => router.refresh())}
    >
      <RefreshCw
        className={`h-3.5 w-3.5 ${pending ? "animate-spin" : ""}`}
        strokeWidth={1.8}
        aria-hidden="true"
      />
      {pending ? "刷新中…" : label}
    </button>
  );
}
