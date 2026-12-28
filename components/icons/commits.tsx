import React from "react";

/** A branch leaving the main line and coming back, with work moving along it. */
export function CommitsIcon({ className }: { className?: string }) {
  const branch = "M13 24c4 0 5-13 10-13h6c5 0 6 13 10 13";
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
      <path d="M2 24h4M13 24h26M46 24h4" />
      <path d={branch} />
      <path
        d={branch}
        pathLength={1}
        strokeWidth={3}
        className="icon-pulse"
      />
      <circle cx="9.5" cy="24" r="3.5" fill="var(--paper)" />
      <circle cx="42.5" cy="24" r="3.5" fill="currentColor" />
      <circle cx="26" cy="11" r="3.5" fill="var(--paper)" />
    </svg>
  );
}
