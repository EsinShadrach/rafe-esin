import React from "react";
import { InView } from "~/components/ui/in-view";
import { cn } from "~/lib/utils";

const EASE_IN = "cubic-bezier(0.55, 0, 0.8, 0.6)";
const EASE_OUT = "cubic-bezier(0.2, 0.6, 0.3, 1)";

const lines = [
  // Top and left leave the top-left corner together...
  { at: "top-0 left-0 h-px w-full origin-left", from: "scaleX(0)" },
  { at: "top-0 left-0 w-px h-full origin-top", from: "scaleY(0)" },
  // ...then right and bottom carry on to the opposite corner.
  { at: "top-0 -right-px w-px h-[calc(100%+1px)] origin-top", from: "scaleY(0)", second: true },
  { at: "left-0 -bottom-px h-px w-[calc(100%+1px)] origin-left", from: "scaleX(0)", second: true },
];

/**
 * An outline that draws itself when it scrolls into view: the animated version
 * of `.grid-b`. Drop it in a `relative` box.
 *
 * Top/left sit on the box's own edge; right/bottom sit 1px outside it, so the
 * outline shares edges with neighbouring `grid-b` boxes instead of doubling up.
 */
export function BoxLines({ className }: { className?: string }) {
  return (
    <InView aria-hidden amount={0.15} className="absolute inset-0 pointer-events-none">
      {lines.map((line) => (
        <span
          key={line.at}
          className={cn(
            "box-line absolute bg-ink",
            line.at,
            className,
          )}
          style={
            {
              "--from": line.from,
              "--ease": line.second ? EASE_OUT : EASE_IN,
              "--wait": line.second ? "0.55s" : "0s",
            } as React.CSSProperties
          }
        />
      ))}
    </InView>
  );
}
