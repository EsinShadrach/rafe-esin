import React from "react";
import { InView } from "~/components/ui/in-view";
import { cn } from "~/lib/utils";

// One stroke: steady up to the corner, easing off after it.
const FIRST = { "--ease": "linear", "--time": "0.16s", "--wait": "0s" };
const SECOND = {
  "--ease": "cubic-bezier(0.2, 0.6, 0.3, 1)",
  "--time": "0.28s",
  "--wait": "0.16s",
};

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
 *
 * `now` is for the box at the top of a page: it draws with the first paint
 * instead of waiting for the page's scripts.
 */
export function BoxLines({
  now,
  className,
}: {
  now?: boolean;
  className?: string;
}) {
  const Frame = now ? "div" : InView;
  return (
    <Frame
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", now && "box-now")}
      {...(now ? {} : { amount: 0.15 })}
    >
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
              ...(line.second ? SECOND : FIRST),
            } as React.CSSProperties
          }
        />
      ))}
    </Frame>
  );
}
