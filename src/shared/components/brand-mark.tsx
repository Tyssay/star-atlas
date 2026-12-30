export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="16.5" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M20 3.5 23.4 16.6 36.5 20 23.4 23.4 20 36.5 16.6 23.4 3.5 20 16.6 16.6Z" className="fill-star" />
      <circle cx="20" cy="20" r="2.4" fill="currentColor" />
    </svg>
  );
}
