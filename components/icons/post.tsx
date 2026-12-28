import React from "react";

/** An envelope, with its flap drawing itself shut. */
export function PostIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 52 36"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M13 5h30v25H13z" fill="var(--paper)" />
      <path d="m13 5 15 14L43 5" pathLength={1} className="icon-draw" />
      <path d="m13 30 10.5-15M43 30 32.5 15" />
      <path d="M2 11h6M4 18h4M1 25h7" />
    </svg>
  );
}
