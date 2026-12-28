"use client";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { featuredProjects, type Project } from "~/lib/projects";
import { cn } from "~/lib/utils";

/** How long an image slide stays up. Video slides advance when they end. */
const IMAGE_SLIDE_MS = 6000;
/** the reveal curve (expo-out). */
const EASE_OUT_EXPO = [0.19, 1, 0.22, 1] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Home page showreel of the featured projects.
 *
 * Each slide plays the project's `video` if it has one, otherwise shows its
 * screenshot. New slides wipe in over the old one. Autoplay pauses on hover,
 * on keyboard focus, when the reel is off screen, and starts paused for
 * people who prefer reduced motion; there's always a pause button.
 */
export function ProjectReel() {
  const projects = featuredProjects;
  const count = projects.length;

  const [index, setIndex] = useState(0);
  // The slide being wiped over, kept underneath until the wipe finishes.
  const [previous, setPrevious] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const inView = useInView(rootRef, { amount: 0.4 });

  useEffect(() => {
    if (reduceMotion) setUserPaused(true);
  }, [reduceMotion]);

  if (count === 0) return null;

  const paused = userPaused || hovered || focused || !inView || count < 2;
  const project = projects[index];

  const goTo = (target: number, dir: 1 | -1) => {
    const next = ((target % count) + count) % count;
    if (next === index) return;
    setPrevious(index);
    setDirection(dir);
    setIndex(next);
    setVideoProgress(0);
  };
  const showNext = () => goTo(index + 1, 1);
  const showPrevious = () => goTo(index - 1, -1);

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Featured projects"
      className="mt-36"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      {/* Media frame. grid-b outside, clip inside (see globals.css). */}
      <div className="bg-black grid-b">
        <Link
          href={`/projects/${project.slug}`}
          // The title cell below is the accessible link; this one is a
          // mouse convenience, so keep it out of the tab order.
          tabIndex={-1}
          aria-hidden
          className="relative block w-full overflow-hidden aspect-[16/10]"
        >
          {previous !== null ? (
            <div className="absolute inset-0">
              <Slide project={projects[previous]} active={false} />
            </div>
          ) : null}

          <motion.div
            key={index}
            className="absolute inset-0"
            initial={
              reduceMotion || previous === null
                ? false
                : {
                    clipPath:
                      direction === 1
                        ? "inset(0% 0% 0% 100%)"
                        : "inset(0% 100% 0% 0%)",
                  }
            }
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 1, ease: EASE_OUT_EXPO }}
            onAnimationComplete={() => setPrevious(null)}
          >
            <Slide
              project={project}
              active
              paused={paused}
              priority={index === 0}
              onEnded={showNext}
              onProgress={setVideoProgress}
            />
          </motion.div>

          {/* Progress. For images its CSS animation is the timer. */}
          {count > 1 ? (
            <div className="absolute inset-x-0 bottom-0 z-10 h-1 bg-white/20">
              {project.video ? (
                <div
                  className="h-full bg-white origin-left transition-transform duration-300 ease-linear"
                  style={{ transform: `scaleX(${videoProgress})` }}
                />
              ) : (
                <div
                  key={index}
                  className="h-full bg-white origin-left"
                  style={{
                    transform: "scaleX(0)",
                    animation: `reel-progress ${IMAGE_SLIDE_MS}ms linear forwards`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                  onAnimationEnd={showNext}
                />
              )}
            </div>
          ) : null}
        </Link>
      </div>

      {/* Bar under the frame: title · slide list · controls. */}
      <div className="grid grid-cols-2 lg:grid-cols-4">
        <Link
          href={`/projects/${project.slug}`}
          className="col-span-2 bg-white grid-b group"
        >
          <div className="relative h-full p-6 overflow-hidden md:p-8">
            <div className="absolute inset-0 bg-black -translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />
            <div
              className="relative z-10 transition-colors duration-300 group-hover:text-white"
              aria-live={paused ? "polite" : "off"}
            >
              <div className="text-sm font-bold tracking-widest uppercase opacity-60">
                Featured · {pad(index + 1)} / {pad(count)}
              </div>
              <div className="mt-2 text-4xl font-black uppercase md:text-6xl">
                {project.title}
              </div>
              <div className="flex flex-wrap items-center mt-3 text-sm font-bold tracking-widest uppercase gap-3 opacity-80">
                {(project.about ?? [project.kind]).map((tag, tagIndex) => (
                  <React.Fragment key={tag}>
                    {tagIndex > 0 ? (
                      <span className="w-1.5 h-1.5 bg-current" aria-hidden />
                    ) : null}
                    <span>{tag}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </Link>

        {/* Jump list — desktop only; mobile gets prev/next. */}
        <ol className="flex-col hidden bg-white grid-b lg:flex">
          {projects.map((item, itemIndex) => (
            <li
              key={item.slug}
              className="flex flex-1 border-b border-black last:border-b-0"
            >
              <button
                type="button"
                onClick={() =>
                  goTo(itemIndex, itemIndex > index ? 1 : -1)
                }
                aria-current={itemIndex === index ? "true" : undefined}
                className={cn(
                  "flex items-center w-full gap-4 px-6 text-sm font-bold tracking-widest text-left uppercase transition-colors duration-300",
                  itemIndex === index
                    ? "bg-black text-white"
                    : "hover:bg-black hover:text-white",
                )}
              >
                <span className="opacity-60">{pad(itemIndex + 1)}</span>
                <span>{item.title}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="grid grid-cols-3 col-span-2 lg:col-span-1">
          <ControlButton label="Previous project" onClick={showPrevious}>
            <ArrowLeft />
          </ControlButton>
          <ControlButton
            label={userPaused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => setUserPaused((value) => !value)}
          >
            {userPaused ? <Play /> : <Pause />}
          </ControlButton>
          <ControlButton label="Next project" onClick={showNext}>
            <ArrowRight />
          </ControlButton>
        </div>
      </div>
    </section>
  );
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex items-center justify-center h-16 bg-white grid-b lg:h-auto transition-colors duration-300 hover:bg-black hover:text-white [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:scale-110"
    >
      {children}
    </button>
  );
}

function Slide({
  project,
  active,
  paused = true,
  priority = false,
  onEnded,
  onProgress,
}: {
  project: Project;
  active: boolean;
  paused?: boolean;
  priority?: boolean;
  onEnded?: () => void;
  onProgress?: (fraction: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active && !paused) {
      // Autoplay can be refused (e.g. low-power mode); the poster stays up.
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [active, paused]);

  if (project.video) {
    return (
      <video
        ref={videoRef}
        src={project.video}
        poster={project.image.src}
        muted
        playsInline
        preload={active ? "auto" : "metadata"}
        className="object-cover w-full h-full"
        onEnded={active ? onEnded : undefined}
        onTimeUpdate={
          active && onProgress
            ? (event) => {
                const { currentTime, duration } = event.currentTarget;
                if (duration) onProgress(currentTime / duration);
              }
            : undefined
        }
      />
    );
  }

  return (
    <Image
      src={project.image}
      alt={`${project.title} preview`}
      fill
      placeholder="blur"
      priority={priority}
      sizes="(min-width: 1536px) 1536px, 100vw"
      className="object-cover"
    />
  );
}
