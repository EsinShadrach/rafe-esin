import { FolderOpen, Smartphone } from "lucide-react";
import Link from "next/link";
import React from "react";
import { HerSafeSpaceCover } from "~/components/covers/her-safe-space/her-safe-space-cover";
import { PantechCover } from "~/components/covers/pantech/pantech-cover";
import { PuntrrCover } from "~/components/covers/puntrr/puntrr-cover";
import { BrutalButton } from "~/components/ui/brutal-button";
import { CornerCells } from "~/components/ui/corner-cells";
import { getProject } from "~/lib/projects";
import { cn } from "~/lib/utils";

/**
 * Three staggered cards on the 4-column grid, straight after Expertise. The
 * lead spans columns 1-3; the second starts in columns 3-4 exactly where the
 * lead's picture ends; the third sits back in columns 1-2.
 */
export function FeaturedWork() {
  return (
    <section
      aria-labelledby="selected-work"
      className="mt-[calc(var(--unit)*1.5)]"
    >
      <h2 id="selected-work" className="sr-only">
        Selected work
      </h2>

      <div className="grid gap-y-unit md:grid-cols-2 md:gap-y-0">
        <WorkCard slug="puntrr" cover={<PuntrrCover />} wide />
        {/* The lead's 16:9 picture is 1.5 of these columns wide: 150% * 9/16. */}
        <WorkCard
          slug="pantech"
          cover={<PantechCover />}
          className="md:col-start-2 md:row-span-2 md:row-start-1 md:mt-[84.375%] md:self-start"
        />
        <WorkCard
          slug="her-safe-space"
          cover={<HerSafeSpaceCover />}
          className="md:col-start-1 md:row-start-2 md:mt-[calc(var(--unit)*1.85)]"
        />
        <BrutalButton
          href="/projects"
          label="View all work"
          icon={FolderOpen}
          className="md:col-start-2 md:row-start-2 md:w-1/2 md:self-end md:justify-self-end"
        />
      </div>
    </section>
  );
}

function WorkCard({
  slug,
  cover,
  wide,
  className,
}: {
  slug: string;
  cover: React.ReactNode;
  /** Picture runs one column past the title bar, as 16:9 instead of square. */
  wide?: boolean;
  className?: string;
}) {
  const project = getProject(slug);
  if (!project) return null;

  return (
    <article className={className}>
      <Link
        href={`/projects/${project.slug}`}
        data-cover-area
        className="group block"
      >
        <div className={cn("relative", wide && "md:w-[150%]")}>
          {/* On hover the picture pulls in from an ink frame. */}
          <div className="bg-ink">
            <div
              className={cn(
                "relative transition-[clip-path] duration-300 ease-expo [clip-path:inset(0_round_0px)] group-hover:[clip-path:inset(8px_round_8px)] group-focus-visible:[clip-path:inset(8px_round_8px)]",
                wide ? "aspect-video" : "aspect-square",
              )}
            >
              {cover}
            </div>
          </div>
          {wide ? (
            <CornerCells
              icon={Smartphone}
              className="absolute bottom-0 left-full hidden md:flex"
            />
          ) : null}
        </div>

        <div className="grid-b flex min-h-[calc(var(--unit)*1.39)] items-center justify-between gap-6 bg-paper px-[calc(var(--unit)*0.36)] transition-colors duration-300 group-hover:bg-ink group-hover:text-paper group-focus-visible:bg-ink group-focus-visible:text-paper">
          <h3 className="type-title">{project.title}</h3>
          {project.highlight ? (
            <span className="type-label shrink-0 text-right">
              {project.highlight}
            </span>
          ) : null}
        </div>
      </Link>

      {/* Two halves of a two-column card: each label is one grid column. */}
      {project.about ? (
        <ul className="grid grid-cols-2">
          {project.about.map((label) => (
            <li
              key={label}
              className="grid-b flex min-h-[var(--unit)] items-center bg-paper px-[calc(var(--unit)*0.36)] py-2 text-[clamp(0.9375rem,1.08vw,1.25rem)] font-medium leading-tight tracking-[-0.01em]"
            >
              {label}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
