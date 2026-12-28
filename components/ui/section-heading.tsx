import { SparkleIcon } from "lucide-react";
import React from "react";
import { DisplayHeading } from "~/components/ui/display-heading";
import { cn } from "~/lib/utils";

/**
 * Left-aligned section title with the sparkle cluster and a line of intro.
 * Wrap a word of the title in asterisks to make it 3D.
 */
export function SectionHeading({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn("px-[calc(var(--unit)*0.36)]", className)}>
      <div className="flex max-w-fit items-start gap-3">
        <DisplayHeading text={title} />
        <div aria-hidden className="relative -mt-5 h-14 w-14 shrink-0">
          {[
            { at: "left-0 top-4 h-8 w-8", delay: "0s" },
            { at: "left-7 top-0 h-7 w-7", delay: "0.6s" },
            { at: "left-8 top-9 h-4 w-4", delay: "1.2s" },
          ].map((spark) => (
            <SparkleIcon
              key={spark.at}
              strokeWidth={1.5}
              className={cn("sparkle-animate absolute", spark.at)}
              style={{ animationDelay: spark.delay }}
            />
          ))}
        </div>
      </div>
      {subtitle ? (
        // Paper behind the words, so the grid line doesn't cut through them.
        <p className="type-intro mt-5 max-w-[40ch]">
          <span className="bg-paper box-decoration-clone">{subtitle}</span>
        </p>
      ) : null}
    </div>
  );
}
