import { SparkleIcon } from "lucide-react";
import React from "react";
import { TextGenerateEffect } from "~/components/ui/text-generate";

/**
 * Title block that sits under the fixed navbar on every inner page. Mirrors the
 * hero's ruled box: lines draw themselves in on mount.
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
}) {
  return (
    <header className="pt-[7.5rem] md:pt-40 text-zinc-900">
      <div className="relative flex w-full py-16 md:py-24 bg-[rgb(249_249_249)]">
        <div className="absolute inset-x-0 top-0 h-px bg-black animate-width" />
        <div className="absolute inset-y-0 left-0 w-px h-full bg-black animate-height" />
        <div className="absolute inset-y-0 right-0 w-px h-full bg-black animate-height" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-black animate-width" />

        <div className="w-full px-6 md:px-12">
          {eyebrow ? (
            <div className="flex items-center text-sm font-medium tracking-widest uppercase gap-2 md:text-base">
              <SparkleIcon className="w-4 h-4 animate-pulse" strokeWidth={1} />
              <span>{eyebrow}</span>
            </div>
          ) : null}
          <h1 className="mt-4 text-5xl font-black uppercase md:text-8xl">
            {title}
          </h1>
          {subtitle ? (
            <TextGenerateEffect
              words={subtitle}
              className="max-w-2xl text-xl italic font-medium opacity-75 md:text-2xl"
            />
          ) : null}
        </div>
      </div>
    </header>
  );
}
