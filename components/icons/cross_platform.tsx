import React from "react";

/** A browser window and a phone sharing one prompt: the hero's centre icon. */
export function CrossPlatformIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 50"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      <path d="M36 41H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h42a3 3 0 0 1 3 3v6" />
      <path d="M2 12h34" />
      <path d="M7.5 7.5h.01M12.5 7.5h.01M17.5 7.5h.01" strokeWidth={2.6} />
      <path d="m10 20 6 5.5-6 5.5" />
      <path d="M20 31h8" className="caret" />
      <rect x="40" y="16" width="18" height="32" rx="3.5" />
      <path d="M47 20.5h4" />
      <path d="M46 38h6" className="caret caret-late" />
    </svg>
  );
}
