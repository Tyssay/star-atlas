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
      className={`flex shrink-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center ${className}`}
    >
      <div className="flex min-w-0 flex-col gap-2 sm:flex-1 sm:flex-row sm:flex-wrap sm:items-center">
        {children}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 sm:flex-nowrap">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
