"use client";
import { ArrowRight, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useId, useState } from "react";
import { LiveCover } from "~/components/covers/live-cover";
import { BrutalButton } from "~/components/ui/brutal-button";
import { ExtrudedWord } from "~/components/ui/extruded-word";
import { InView } from "~/components/ui/in-view";
import { education, jobs, type Job } from "~/lib/experience";
import { getProject } from "~/lib/projects";
import { cn } from "~/lib/utils";

const PAD = "px-[calc(var(--unit)*0.36)]";
const SMALL = "text-[clamp(0.9375rem,1.08vw,1.25rem)] leading-snug";
const COMPANY =
  "text-[clamp(1.375rem,1.85vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em]";

/**
 * Every job on the four columns. Each opens by itself: closing the one above
 * would pull the page out from under the cursor.
 */
export function WorkHistory() {
  const [open, setOpen] = useState([0]);

  return (
    <div>
      {jobs.map((job, index) => (
        <Row
          key={job.company}
          job={job}
          open={open.includes(index)}
          onToggle={() =>
            setOpen((now) =>
              now.includes(index)
                ? now.filter((n) => n !== index)
                : [...now, index],
            )
          }
        />
      ))}
      <div className="grid-b grid gap-y-1 bg-paper py-6 md:min-h-[calc(var(--unit)*1.35)] md:grid-cols-4 md:items-center">
        <p className={cn(PAD, COMPANY)}>{education.school}</p>
        <p className={cn(PAD, SMALL)}>{education.degree}</p>
        <p className={cn(PAD, SMALL, "hidden md:block")}>{education.place}</p>
        <p className={cn(PAD, SMALL, "text-[#6d6c68] md:text-ink")}>
          {education.dates}
        </p>
      </div>
    </div>
  );
}

function Row({
  job,
  open,
  onToggle,
}: {
  job: Job;
  open: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  return (
    <div>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className={cn(
            "group/job grid-b block w-full text-left transition-colors duration-300",
            open ? "bg-ink text-paper" : "bg-paper",
          )}
        >
          <span className="relative block overflow-hidden">
            {/* Wipes in from the left on hover, like the project list. */}
            <span
              aria-hidden
              className={cn(
                "absolute inset-0 origin-left scale-x-0 bg-[#e9e7e2] transition-transform duration-500 ease-expo",
                !open && "[@media(hover:hover)]:group-hover/job:scale-x-100",
              )}
            />
            <span className="relative grid gap-y-1 py-6 pr-unit md:min-h-[calc(var(--unit)*1.35)] md:grid-cols-4 md:items-center md:pr-0">
              <span className={cn(PAD, COMPANY)}>{job.company}</span>
              <span className={cn(PAD, SMALL)}>{job.role}</span>
              <span className={cn(PAD, SMALL, "hidden md:block")}>
                {job.place}
              </span>
              <span
                className={cn(
                  PAD,
                  SMALL,
                  open ? "text-[#a3a29d]" : "text-[#6d6c68]",
                  "md:text-current",
                )}
              >
                {job.dates}
              </span>
            </span>
            <span
              aria-hidden
              className="absolute inset-y-0 right-0 grid w-unit place-items-center"
            >
              <Plus
                strokeWidth={1.25}
                className={cn(
                  "h-7 w-7 transition-transform duration-500 ease-expo",
                  open && "rotate-45",
                )}
              />
            </span>
          </span>
        </button>
      </h3>

      {/* Closed, it's out of the tab order as well as out of sight. */}
      <div
        id={id}
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-700 ease-expo motion-reduce:transition-none",
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
        )}
      >
        {/* 1px wider than the page, so it doesn't cut off the right-hand line. */}
        <div className="-mr-px min-h-0 overflow-hidden pr-px">
          <Details job={job} open={open} />
        </div>
      </div>
    </div>
  );
}

function Details({ job, open }: { job: Job; open: boolean }) {
  return (
    <div className="grid md:grid-cols-2">
      <div className="flex flex-col">
        <ul className={cn("grid-b flex-1 space-y-4 bg-paper py-[calc(var(--unit)*0.5)]", PAD)}>
          {job.points.map((point) => (
            <li key={point} className="type-body flex gap-4 !leading-[1.45]">
              <ArrowRight
                aria-hidden
                strokeWidth={1.25}
                className="mt-[0.2em] h-[1.1em] w-[1.1em] shrink-0"
              />
              {point}
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2">
          <p
            className={cn(
              "grid-b flex min-h-[var(--unit)] items-center bg-paper py-3 text-[clamp(0.875rem,1vw,1.125rem)] leading-snug text-[#6d6c68]",
              PAD,
              !job.slug && "col-span-2",
            )}
          >
            {job.tools}
          </p>
          {job.slug ? (
            <BrutalButton
              href={`/projects/${job.slug}`}
              label="Case study"
              icon={ArrowRight}
              className="[&>div]:h-full"
            />
          ) : null}
        </div>
      </div>
      {job.slug ? (
        <Cover slug={job.slug} open={open} />
      ) : job.figure ? (
        <Figure figure={job.figure} open={open} />
      ) : null}
    </div>
  );
}

function Cover({ slug, open }: { slug: string; open: boolean }) {
  const project = getProject(slug)!;
  const [playing, setPlaying] = useState(false);

  // Starts once the row has opened, and stays until it has closed again.
  useEffect(() => {
    const timer = setTimeout(() => setPlaying(open), 700);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <Link
      href={`/projects/${slug}`}
      aria-label={`${project.title} case study`}
      data-cover-area
      className="grid-b block bg-ink"
    >
      <span className="relative block aspect-video h-full w-full overflow-hidden">
        <Image
          src={project.image}
          alt=""
          fill
          placeholder="blur"
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-top"
        />
        {playing ? <LiveCover slug={slug} /> : null}
      </span>
    </Link>
  );
}

function Figure({
  figure,
  open,
}: {
  figure: NonNullable<Job["figure"]>;
  open: boolean;
}) {
  return (
    <div className="grid-b grid aspect-video place-content-center gap-3 bg-ink text-center text-paper md:aspect-auto">
      {open ? (
        <InView
          data-extrude-area
          className="text-[clamp(5rem,12vw,14rem)] font-black leading-none tracking-[-0.03em]"
        >
          <span className="sr-only">{figure.value}</span>
          <ExtrudedWord text={figure.value} dark />
        </InView>
      ) : null}
      <p className="type-intro">{figure.label}</p>
    </div>
  );
}
