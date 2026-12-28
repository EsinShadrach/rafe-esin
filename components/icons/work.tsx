import React from "react";
import { cn } from "~/lib/utils";

/** A deck of project cards, dealt round and round. */
export function WorkIcon({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("relative block aspect-[4/3]", className)}>
      {[0, 1, 2].map((card) => (
        <span
          key={card}
          className="deck-card absolute inset-x-0 bottom-0 h-[72%] rounded-[3px] border-[1.5px] border-ink bg-paper"
          style={{ "--delay": `${card * -1.6}s` } as React.CSSProperties}
        >
          <span className="absolute left-[12%] top-[20%] h-[1.5px] w-[45%] bg-ink" />
          <span className="absolute left-[12%] top-[42%] h-[1.5px] w-[28%] bg-ink" />
        </span>
      ))}
    </span>
  );
}
