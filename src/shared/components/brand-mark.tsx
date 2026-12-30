export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#0B222E" />
      <circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M32 12 36.4 27.6 52 32 36.4 36.4 32 52 27.6 36.4 12 32 27.6 27.6Z" fill="#D99A00" />
      <circle cx="32" cy="32" r="3" fill="#0B222E" />
    </svg>
  );
}
