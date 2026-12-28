import type { LucideIcon, LucideProps } from "lucide-react";
import React from "react";

/** The X (formerly Twitter) logo, drawn in Lucide's 24x24 stroke style. */
export const XIcon: LucideIcon = React.forwardRef<SVGSVGElement, LucideProps>(
  function XIcon({ strokeWidth = 2, ...props }, ref) {
    return (
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
      >
        <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
        <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
      </svg>
    );
  },
);
