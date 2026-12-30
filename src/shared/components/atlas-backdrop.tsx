export function AtlasBackdrop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 900"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeOpacity="0.12" strokeWidth="1">
        <path d="M-40 180 118 112 246 214 420 86 606 174 844 58" />
        <path d="M82 710 218 628 376 702 544 574 702 640 842 536" />
        <path d="M118 112 92 384 218 628" />
        <path d="M420 86 376 702" />
        <path d="M606 174 544 574" />
      </g>
      <g fill="currentColor" fillOpacity="0.46">
        <circle cx="118" cy="112" r="2.4" />
        <circle cx="246" cy="214" r="2" />
        <circle cx="420" cy="86" r="2.7" />
        <circle cx="606" cy="174" r="2" />
        <circle cx="92" cy="384" r="2.2" />
        <circle cx="376" cy="702" r="2.5" />
        <circle cx="544" cy="574" r="2.2" />
        <circle cx="702" cy="640" r="2" />
      </g>
      <g fill="currentColor" fillOpacity="0.46">
        <circle cx="218" cy="628" r="3.2" />
        <circle cx="844" cy="58" r="3" />
      </g>
    </svg>
  );
}
