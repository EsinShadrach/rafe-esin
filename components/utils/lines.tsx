import React from "react";

/**
 * The fixed background grid: 2 columns on mobile, 4 from md up.
 *
 * Same pixel convention as `.grid-b` (globals.css): a line on each column's
 * LEFT edge, plus one just past the right edge. A `grid-b` box spanning any
 * run of columns therefore lands its edges exactly on these lines.
 */
export function GridLines({ isWhite }: { isWhite?: boolean }) {
  // Opaque colours (#333 is white/20 over black) to match grid-b-dark.
  const line = isWhite ? "border-[#333]" : "border-[#d6d5d2]";
  const bg = isWhite ? "bg-[#333]" : "bg-[#d6d5d2]";

  return (
    <div className="container fixed inset-0 min-h-screen pointer-events-none">
      <div className="relative flex h-full">
        <div className={`w-full h-full border-l animate-height ${line}`} />
        <div className={`w-full h-full border-l animate-height ${line}`} />
        <div
          className={`hidden w-full h-full border-l md:block animate-height ${line}`}
        />
        <div
          className={`hidden w-full h-full border-l md:block animate-height ${line}`}
        />
        <div
          className={`absolute top-0 -right-px w-px h-full animate-height ${bg}`}
        />
      </div>
    </div>
  );
}
