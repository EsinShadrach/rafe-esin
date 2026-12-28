import React from "react";
import { cn } from "~/lib/utils";

/** Small uppercase label split around an icon, above a centred heading. */
export function SplitLabel({
  left,
  right,
  children,
  className,
}: {
  left: string;
  right: string;
  /** The icon between the two halves. */
  children: React.ReactNode;
  className?: string;
}) {
  return (
    // Equal outer columns keep the icon dead centre whatever the text widths.
    <p
      className={cn(
        "type-label grid grid-cols-[1fr_auto_1fr] items-center gap-4 md:gap-7",
        className,
      )}
    >
      <span className="text-right">{left}</span>
      {children}
      <span className="text-left">{right}</span>
    </p>
  );
}
