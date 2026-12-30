import type { ReactNode } from "react";

export function ListToolbar({
  children,
  actions,
  className = ""
}: {
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex shrink-0 flex-wrap items-center gap-2 ${className}`}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{children}</div>
      {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
    </div>
  );
}

export function ListToolbarPanel({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mt-2 shrink-0 rounded-lg border border-slate-200 bg-white px-4 py-3.5 shadow-panel ${className}`}
    >
      {children}
    </div>
  );
}
