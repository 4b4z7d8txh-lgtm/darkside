/** A half-disc and its outline: the same shape seen from two sides. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d="M11 2.5a9.5 9.5 0 0 0 0 19z" fill="currentColor" />
      <path
        d="M14 3.6a8.6 8.6 0 0 1 0 16.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
