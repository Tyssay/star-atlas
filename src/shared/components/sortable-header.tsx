"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

type SortableHeaderProps = {
  label: string;
  direction?: "asc" | "desc";
  className?: string;
};

const headerControl =
  "inline-flex items-center gap-1 rounded-sm text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

function SortIndicator({ direction }: { direction?: "asc" | "desc" }) {
  if (direction === "asc") {
    return <ArrowUp className="h-3 w-3 text-brand-600" strokeWidth={2} aria-hidden="true" />;
  }
  if (direction === "desc") {
    return <ArrowDown className="h-3 w-3 text-brand-600" strokeWidth={2} aria-hidden="true" />;
  }
  return <ChevronsUpDown className="h-3 w-3 text-slate-400" strokeWidth={1.8} aria-hidden="true" />;
}

function sortLabel(label: string, direction?: "asc" | "desc") {
  if (direction === "asc") return `${label}已按升序排列，点击切换为降序`;
  if (direction === "desc") return `${label}已按降序排列，点击切换为升序`;
  return `按${label}排序`;
}

export function SortableHeaderLink({
  label,
  href,
  direction,
  className = ""
}: SortableHeaderProps & { href: string }) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={sortLabel(label, direction)}
      className={`${headerControl} ${className}`}
    >
      {label}
      <SortIndicator direction={direction} />
    </Link>
  );
}

export function SortableHeaderButton({
  label,
  direction,
  onClick,
  className = ""
}: SortableHeaderProps & { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={sortLabel(label, direction)}
      className={`${headerControl} ${className}`}
    >
      {label}
      <SortIndicator direction={direction} />
    </button>
  );
}
