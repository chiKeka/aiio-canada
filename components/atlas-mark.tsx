export function AtlasMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth=".9"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9" transform="rotate(45 12 12)" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9" transform="rotate(-45 12 12)" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
    </svg>
  );
}
