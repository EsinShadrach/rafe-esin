import { ArrowRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import React from "react";
import { LiftPlate } from "~/components/ui/lift-plate";
import { cn } from "~/lib/utils";

/**
 * The cell every button is made of: one grid unit tall, a paper face on an ink
 * plate. On hover the face lifts (see LiftPlate) and an arrow slides in.
 *
 * The face is `grid-b`, so cells placed side by side share one 1px edge.
 */
export function BrutalFace({
  label,
  icon: Icon,
  dark,
  className,
}: {
  label: string;
  icon?: LucideIcon;
  /** For the menu: ink face, #333 edges, paper plate. */
  dark?: boolean;
  className?: string;
}) {
  return (
    // hover:z-10 keeps the lifted face above the cell to its right.
    <LiftPlate
      className={cn(
        "group/face relative h-unit hover:z-10",
        dark ? "bg-paper" : "bg-ink",
        className,
      )}
      faceClassName={cn(
        "grid-b",
        dark ? "bg-ink text-paper grid-b-dark" : "bg-paper text-ink",
      )}
    >
        <div className="relative flex h-full items-center justify-between gap-4 overflow-hidden px-[calc(var(--unit)*0.36)]">
          <ArrowRight
            aria-hidden
            className="absolute h-5 w-5 -translate-x-12 opacity-0 transition duration-300 ease-out group-hover/face:translate-x-0 group-hover/face:opacity-100"
          />
          <span className="type-label whitespace-nowrap transition-transform duration-300 ease-out group-hover/face:translate-x-8">
            {label}
          </span>
          {Icon ? (
            <Icon
              aria-hidden
              strokeWidth={1.75}
              className="h-6 w-6 shrink-0 transition-transform duration-500 ease-expo group-hover/face:-rotate-12 group-hover/face:scale-125"
            />
          ) : null}
        </div>
    </LiftPlate>
  );
}

export function BrutalButton({
  href,
  label,
  icon,
  external,
  download,
  dark,
  onClick,
  className,
}: {
  href: string;
  label: string;
  icon?: LucideIcon;
  external?: boolean;
  /** Save the file under this name instead of opening it. */
  download?: string;
  dark?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const classes = cn("relative block hover:z-10", className);
  const face = <BrutalFace label={label} icon={icon} dark={dark} />;

  // next/link would try to route to the file.
  if (download) {
    return (
      <a href={href} download={download} onClick={onClick} className={classes}>
        {face}
      </a>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={classes}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {face}
    </Link>
  );
}
