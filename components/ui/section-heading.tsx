"use client";
import { SparkleIcon } from "lucide-react";
import React from "react";
import { TextGenerateEffect } from "~/components/ui/text-generate";

/**
 * Oversized uppercase section title with the sparkle cluster and an italic
 * subline — the same treatment the Expertise section uses.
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
    <div className={className}>
      <div className="flex max-w-fit gap-4">
        <TextGenerateEffect
          words={title}
          className="text-5xl font-black uppercase md:text-7xl"
        />
        <div className="relative opacity-75 -translate-x-6 -translate-y-2">
          <SparkleIcon
            className="absolute top-0 left-0 w-10 h-10 sparkle-animate"
            style={{ animationDelay: "0s" }}
            strokeWidth={1}
          />
          <SparkleIcon
            className="absolute w-8 h-8 -top-2 left-8 sparkle-animate"
            style={{ animationDelay: "0.6s" }}
            strokeWidth={1}
          />
          <SparkleIcon
            className="absolute w-6 h-6 top-6 left-8 sparkle-animate"
            style={{ animationDelay: "1.2s" }}
            strokeWidth={1}
          />
        </div>
      </div>
      {subtitle ? (
        <TextGenerateEffect
          words={subtitle}
          className="max-w-xl text-xl italic font-medium opacity-75 md:text-2xl"
        />
      ) : null}
    </div>
  );
}
