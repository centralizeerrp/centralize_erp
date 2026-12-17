/** Decorative arcs that echo the WAH logo. Purely visual, hidden from assistive tech. */
export function ArcMotif({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M120 50 A175 175 0 0 0 120 350"
        stroke="currentColor"
        strokeWidth="46"
      />
      <path
        d="M280 50 A175 175 0 0 1 280 350"
        stroke="currentColor"
        strokeWidth="46"
      />
    </svg>
  )
}
