export function ViinMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden
    >
      <rect x="1" y="1" width="30" height="30" rx="8" fill="currentColor" opacity="0.08" />
      <rect x="1.25" y="1.25" width="29.5" height="29.5" rx="7.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
      <path d="M8.5 23.2 16 8.4 23.5 23.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="miter" />
      <path d="M11.6 18.2h8.8" stroke="#d6ff4a" strokeWidth="1.8" />
    </svg>
  );
}
