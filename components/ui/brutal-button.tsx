import { ArrowRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import React from "react";
import { cn } from "~/lib/utils";

/**
 * The arrow-slide button used across the site: white face on a black backing
 * plate, arrow flies in from the left, trailing icon bounces on hover.
 */
export function BrutalButton({
  href,
  label,
  icon: Icon,
  external,
  className,
}: {
  href: string;
  label: string;
  icon?: LucideIcon;
  external?: boolean;
  className?: string;
}) {
  const face = (
    <div className="w-full bg-black">
      <div className="px-0 py-6 overflow-hidden bg-white border border-black hover:-translate-y-3 border-t-transparent group transition-all duration-300 hover:translate-x-3 hover:border-t-black">
        <div className="flex px-6 text-lg font-semibold gap-1">
          <ArrowRight className="-translate-x-12 transition-all duration-300 group-hover:translate-x-0" />
          <div className="group-hover:translate-x-2 transition-all duration-300 group-hover:scale-105 whitespace-nowrap">
            {label}
          </div>
          {Icon ? (
            <div className="ml-auto">
              <Icon className="group-hover:animate-bounce" />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );

  return (
    <Link
      href={href}
      className={cn("block", className)}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {face}
    </Link>
  );
}
