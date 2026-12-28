"use client";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { hasLiveCover, LiveCover } from "~/components/covers/live-cover";
import { LiftPlate } from "~/components/ui/lift-plate";
import { projects, type Platform, type Project } from "~/lib/projects";
import { cn } from "~/lib/utils";

const filters: { label: string; platform?: Platform }[] = [
  { label: "All work" },
  { label: "Mobile apps", platform: "Mobile" },
  { label: "Web & cloud", platform: "Web" },
];

const matching = (platform?: Platform) =>
  projects.filter((p) => !platform || p.platforms.includes(platform));

/**
 * Every project by name, in columns 1-2. Columns 3-4 show the one you're on;
 * the ones with a living cover start playing if you stay.
 */
export function WorkIndex() {
  const [platform, setPlatform] = useState<Platform>();
  const [slug, setSlug] = useState(projects[0]!.slug);
  const shown = matching(platform);
  const active = projects.find((p) => p.slug === slug)!;

  const filterBy = (next?: Platform) => {
    setPlatform(next);
    const list = matching(next);
    if (!list.some((p) => p.slug === slug)) setSlug(list[0]!.slug);
  };

  return (
    <section aria-label="All projects" className="mt-unit">
      <div
        role="group"
        aria-label="Filter projects"
        className="grid grid-cols-2 md:grid-cols-4"
      >
        {filters.map((filter) => {
          const on = filter.platform === platform;
          return (
            <button
              key={filter.label}
              type="button"
              aria-pressed={on}
              onClick={() => filterBy(filter.platform)}
              className={cn(
                "grid-b flex h-unit items-center px-[calc(var(--unit)*0.36)] text-[clamp(1rem,1.36vw,1.5rem)] font-medium tracking-[-0.015em] transition-colors duration-300 first:col-span-2 md:first:col-span-1",
                on ? "bg-ink text-paper" : "bg-paper hover:bg-[#e9e7e2]",
              )}
            >
              {filter.label}
              <sup className="ml-1.5 text-[0.55em] font-semibold tabular-nums">
                {String(matching(filter.platform).length).padStart(2, "0")}
              </sup>
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2">
        <ul key={platform ?? "all"}>
          {shown.map((project, index) => (
            <li
              key={project.slug}
              className="swap-in relative hover:z-10"
              style={{ "--delay": `${index * 40}ms` } as React.CSSProperties}
            >
              <Row project={project} onActive={() => setSlug(project.slug)} />
            </li>
          ))}
        </ul>

        <div className="hidden md:block">
          <div className="sticky top-unit">
            <Link
              href={`/projects/${slug}`}
              data-cover-area
              // The row on the left is the same link.
              tabIndex={-1}
              aria-hidden
              className="block"
            >
              <Preview slug={slug} />
              <div
                key={slug}
                className="grid-b flex min-h-[calc(var(--unit)*1.75)] items-center bg-paper px-[calc(var(--unit)*0.36)] py-5"
              >
                <p className="fade-in type-intro !leading-[1.35]">
                  {active.summary}
                </p>
              </div>
              <div className="grid grid-cols-2">
                {[active.role, active.year].map((fact) => (
                  <div
                    key={fact}
                    className="grid-b flex h-unit items-center bg-paper px-[calc(var(--unit)*0.36)] text-[clamp(0.9375rem,1.08vw,1.25rem)] font-medium"
                  >
                    <span className="fade-in">{fact}</span>
                  </div>
                ))}
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({
  project,
  onActive,
}: {
  project: Project;
  onActive: () => void;
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      onPointerEnter={onActive}
      onFocus={onActive}
      className="group/row block"
    >
      <Image
        src={project.image}
        alt=""
        placeholder="blur"
        sizes="100vw"
        className="aspect-video h-auto w-full object-cover md:hidden"
      />
      <LiftPlate className="bg-ink" faceClassName="grid-b bg-paper">
        <div className="relative flex h-[calc(var(--unit)*1.5)] items-center overflow-hidden px-[calc(var(--unit)*0.48)]">
          <ArrowRight
            aria-hidden
            strokeWidth={1.5}
            className="absolute h-[calc(var(--unit)*0.5)] w-[calc(var(--unit)*0.5)] -translate-x-[160%] opacity-0 transition duration-500 ease-expo group-hover/row:translate-x-0 group-hover/row:opacity-100 group-focus-visible/row:translate-x-0 group-focus-visible/row:opacity-100"
          />
          {/* The rest of the list steps back while one row is hovered. */}
          <span className="type-name whitespace-nowrap transition duration-500 ease-expo group-hover/row:translate-x-[calc(var(--unit)*0.72)] group-focus-visible/row:translate-x-[calc(var(--unit)*0.72)] md:[ul:hover_a:not(:hover)_&]:text-[#b5b4b0]">
            {project.title}
          </span>
        </div>
      </LiftPlate>
    </Link>
  );
}

/** All the covers in one pile. Choosing one wipes it in over the last. */
function Preview({ slug }: { slug: string }) {
  const top = useRef(1);
  const last = useRef(0);
  const index = projects.findIndex((p) => p.slug === slug);
  // Moving down the list brings the next one up from below, and back.
  const from = index >= last.current ? "100% 0 0 0" : "0 0 100% 0";

  useEffect(() => {
    last.current = index;
  }, [index]);

  return (
    <div className="grid-b bg-ink">
      <div className="relative isolate aspect-video overflow-hidden">
        {projects.map((project) => (
          <Layer
            key={project.slug}
            project={project}
            active={project.slug === slug}
            from={from}
            top={top}
          />
        ))}
      </div>
    </div>
  );
}

function Layer({
  project,
  active,
  from,
  top,
}: {
  project: Project;
  active: boolean;
  from: string;
  top: React.MutableRefObject<number>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const reduceMotion = useReducedMotion();
  const live = hasLiveCover(project.slug);
  // Mounted once you've stayed on it, then only hidden, which also pauses it.
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useLayoutEffect(() => {
    const layer = ref.current;
    const initial = first.current;
    first.current = false;
    if (!active || !layer) return;
    top.current += 1;
    layer.style.zIndex = String(top.current);
    if (initial || reduceMotion) return;
    const easing = "cubic-bezier(0.19, 1, 0.22, 1)";
    layer.animate(
      [{ clipPath: `inset(${from})` }, { clipPath: "inset(0)" }],
      { duration: 900, easing },
    );
    layer.firstElementChild?.animate(
      [{ transform: "scale(1.18)" }, { transform: "none" }],
      { duration: 1400, easing },
    );
    // Only becoming active should play it, not a change of direction.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(
      () => {
        if (active) setMounted(true);
        setPlaying(active);
      },
      // Leaving: play on until the next one has covered it.
      active ? 500 : 900,
    );
    return () => clearTimeout(timer);
  }, [active, live]);

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={project.image}
          alt=""
          fill
          sizes="50vw"
          loading="eager"
          className="object-cover object-top"
        />
        {mounted ? (
          <div
            hidden={!playing}
            className="fade-in absolute inset-0"
            style={{ "--delay": "300ms" } as React.CSSProperties}
          >
            <LiveCover slug={project.slug} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
