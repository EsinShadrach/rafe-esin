import { SparkleIcon, type LucideIcon } from "lucide-react";
import React from "react";
import { cn } from "~/lib/utils";

/**
 * A spinning spark and an icon, half a column each, so the pair fills one
 * column and both its edges land on grid lines.
 */
export function CornerCells({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <div aria-hidden className={cn("flex w-col", className)}>
      <div className="grid h-unit w-half-col place-items-center bg-ink text-paper">
        <SparkleIcon
          className="h-1/2 w-1/2 motion-safe:animate-[spin_12s_linear_infinite]"
          fill="currentColor"
          strokeWidth={1}
        />
      </div>
      <div className="grid-b grid h-unit w-half-col place-items-center bg-paper">
        <Icon className="h-[42%] w-[42%]" strokeWidth={1.25} />
      </div>
    </div>
  );
}
