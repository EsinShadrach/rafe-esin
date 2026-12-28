import { SparkleIcon } from "lucide-react";
import React from "react";
import { TextGenerateEffect } from "~/components/ui/text-generate";
import { BoxLines } from "~/components/ui/box-lines";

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
    <header className="pt-header text-zinc-900">
      <div className="relative flex w-full py-16 md:py-24 bg-[rgb(249_249_249)]">
        <BoxLines now />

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
