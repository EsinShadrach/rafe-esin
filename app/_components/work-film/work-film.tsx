"use client";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clapperboard, Pause, Play } from "lucide-react";
import { useInView } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CoverTime } from "~/components/covers/cover-time";
import { LiveCover, preloadCover } from "~/components/covers/live-cover";
import { glide, ramp } from "~/components/covers/shader-cover";
import { BoxLines } from "~/components/ui/box-lines";
import { BrutalButton } from "~/components/ui/brutal-button";
import { CornerCells } from "~/components/ui/corner-cells";
import { cn } from "~/lib/utils";
import { whenSettled } from "~/lib/when-settled";
import { close, flight, placeOf, SCREEN, view } from "./camera";
import { reel, wall } from "./reel";

/** How long the camera looks at the whole wall, and how long a flight takes. */
const REST = 1.5;
const FLIGHT = 1.9;
/** How long to wait for a cover to load before flying to its still picture. */
const PATIENCE = 2.5;
/** Move the cursor over a project and it waits this long after you stop. */
const LINGER = 1200;

const COPIES = [0, 1, 2];

/**
 * A wall of my apps with a camera flying over it. It dives into a screen, that
 * project's cover opens up from the screen's shape to the whole frame, and
 * then it's off to the next. `reel.ts` says what plays, `camera.ts` how it
 * moves.
 */
export function WorkFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const goTo = useRef<(index: number) => void>(() => undefined);
  const wake = useRef<() => void>(() => undefined);

  /** The project named under the frame. */
  const [index, setIndex] = useState(0);
  /** Covers in the frame: the one playing, and the next while it warms up. */
  const [cast, setCast] = useState<number[]>([]);
  /** The one that's loaded but hasn't started. */
  const [waiting, setWaiting] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [calm, setCalm] = useState(false);
  /** The wall is a lot of pictures, so the top of the page goes first. */
  const [built, setBuilt] = useState(false);
  const reached = useInView(sectionRef, { once: true });
  const onScreen = useInView(sectionRef, { amount: 0.3 });
  const running = onScreen && !paused;
  const runningRef = useRef(running);
  runningRef.current = running;
  useEffect(() => wake.current(), [running]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setCalm(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (built) return;
    const build = () => {
      setBuilt(true);
      preloadCover(reel[0]!.project.slug);
    };
    if (reached) return build();
    return whenSettled(build);
  }, [built, reached]);

  // Nothing flies: choosing a project just shows it.
  useEffect(() => {
    if (!calm) return;
    goTo.current = (next) => {
      setIndex(next);
      setCast([next]);
      setWaiting(null);
    };
    return () => {
      setCast([]);
      setIndex(0);
    };
  }, [calm]);

  useEffect(() => {
    const frame = frameRef.current;
    const plane = wallRef.current;
    if (calm || !built || !frame || !plane) return;

    const columns = Array.from(plane.children) as HTMLElement[];
    const lapOf = (column: number) =>
      columns[column]?.getAnimations()[0]?.effect?.getComputedTiming().progress ?? 0;

    type Phase = "rest" | "load" | "flight" | "play";
    let phase: Phase = "rest";
    let time = 0;
    let at: number | null = null;
    let to: number | null = null;
    let wanted: number | null = null;
    /** Where the two screens were last frame, so they stay the same two. */
    let fromY: number | undefined;
    let toY: number | undefined;
    let started = false;

    const leave = (next: number | null) => {
      to = next;
      phase = "load";
      time = 0;
      fromY = toY = undefined;
      started = false;
      setIndex(next ?? 0);
      setWaiting(next);
      setCast([at, next].filter((i): i is number => i !== null));
    };

    const land = () => {
      at = to;
      time = 0;
      phase = at === null ? "rest" : "play";
      setCast(at === null ? [] : [at]);
      preloadCover(reel[at === null ? 0 : (at + 1) % reel.length]!.project.slug);
      if (wanted !== null && wanted !== at) leave(wanted);
      wanted = null;
    };

    goTo.current = (next) => {
      if (phase === "flight" || phase === "load") wanted = next;
      else if (next !== at) leave(next);
      else time = 0;
      wake.current();
    };

    // The cursor leans the wall, on a delay so it glides.
    const lean = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let touched = -Infinity;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = frame.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      target.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      touched = performance.now();
      wake.current();
    };
    const onLeave = () => {
      target.x = target.y = 0;
      touched = -Infinity;
      wake.current();
    };
    frame.addEventListener("pointermove", onMove);
    frame.addEventListener("pointerleave", onLeave);

    let size = { width: frame.clientWidth, height: frame.clientHeight };
    const observer = new ResizeObserver(() => {
      size = { width: frame.clientWidth, height: frame.clientHeight };
      wake.current();
    });
    observer.observe(frame);

    /** A cover on the wall: `open` 0 is its screen's shape, 1 the whole frame. */
    const lay = (
      layer: HTMLDivElement,
      camera: string,
      place: { x: number; y: number },
      open: number,
      opacity: number,
    ) => {
      const aspect = size.width / size.height;
      const shape = SCREEN.width / (SCREEN.height * aspect);
      const inset = Math.max(0, (1 - shape) / 2) * 100 * (1 - open);
      const round = SCREEN.round * close(aspect) * (1 - open);
      layer.style.opacity = String(opacity);
      layer.style.clipPath = `inset(0 ${inset}% round ${round}cqw)`;
      layer.style.transform = `${camera} translate(${place.x}cqw, ${place.y}cqw) scale(${1 / close(aspect)}) translate(-50%, -50%)`;
    };

    const draw = () => {
      const aspect = size.width / size.height;
      const q = phase === "flight" ? Math.min(1, time / FLIGHT) : 0;

      const from = at === null ? null : placeOf(reel[at]!, lapOf(reel[at]!.column), fromY);
      const next = to === null ? null : placeOf(reel[to]!, lapOf(reel[to]!.column), toY);
      fromY = from?.y;
      if (phase === "flight") toY = next?.y;

      const landed = phase === "play" || (phase === "load" && at !== null);
      plane.style.visibility = landed ? "hidden" : "";
      plane.toggleAttribute("data-paused", landed || !runningRef.current);

      const camera = view(
        phase === "flight" ? flight(from, next, q, aspect) : flight(null, null, 0, aspect),
        lean,
      );
      if (!landed) {
        plane.style.transform = camera;
        // The rest of the wall falls back as a cover opens over it.
        const lit = Math.max(
          at === null ? 0 : 1 - glide(q, 0.05, 0.4),
          to === null ? 0 : glide(q, 0.62, 0.95),
        );
        plane.style.opacity = String(1 - lit * 0.6);
      }

      const leaving = at === null ? null : layers.current[at];
      if (leaving) {
        if (landed) {
          leaving.style.transform = "translate(-50%, -50%)";
          leaving.style.clipPath = "none";
          leaving.style.opacity = "1";
        } else if (from) {
          lay(leaving, camera, from, 1 - glide(q, 0, 0.36), 1 - glide(q, 0.34, 0.48));
        }
      }
      const coming = phase === "flight" && to !== null ? layers.current[to] : null;
      if (coming && next) {
        lay(coming, camera, next, glide(q, 0.64, 1), glide(q, 0.48, 0.64));
      }

      bars.current.forEach((bar, i) => {
        if (!bar) return;
        const now = to ?? at;
        const done =
          phase === "rest" || now === null || (phase !== "play" && to === null)
            ? 0
            : i < now
              ? 1
              : i > now
                ? 0
                : phase === "play"
                  ? 0.2 + 0.8 * ramp(time, 0, reel[i]!.play)
                  : 0.2 * q;
        bar.style.transform = `scaleX(${done})`;
      });
    };

    let last = performance.now();
    let request = 0;
    const step = (now: number) => {
      request = requestAnimationFrame(step);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      const follow = 1 - Math.exp(-dt * 6);
      lean.x += (target.x - lean.x) * follow;
      lean.y += (target.y - lean.y) * follow;

      // A flight always finishes; everything else waits while it's paused.
      const live = runningRef.current;
      const busy = phase === "load" || phase === "flight";
      if (!live && !busy) {
        // Paused, and the wall has stopped leaning: nothing left to draw.
        if (Math.abs(target.x - lean.x) + Math.abs(target.y - lean.y) < 0.002) {
          cancelAnimationFrame(request);
          request = 0;
        }
        return draw();
      } else if (!(phase === "play" && now - touched < LINGER)) {
        time += dt;
      }

      if (phase === "rest" && time > REST) leave(0);
      else if (phase === "play" && time > reel[at!]!.play) {
        leave(at! + 1 < reel.length ? at! + 1 : null);
      } else if (phase === "load") {
        const ready = to === null || layers.current[to]?.querySelector("[data-ready]");
        if ((ready && time > 0.1) || time > PATIENCE) {
          phase = "flight";
          time = 0;
        }
      } else if (phase === "flight") {
        if (!started && time > FLIGHT * 0.5) {
          started = true;
          setWaiting(null);
        }
        if (time >= FLIGHT) land();
      }
      draw();
    };

    // Asleep while there's nothing to see, or nothing changing.
    let seen = false;
    wake.current = () => {
      if (!seen || request) return;
      last = performance.now();
      request = requestAnimationFrame(step);
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = !!entry?.isIntersecting;
      if (seen) return wake.current();
      cancelAnimationFrame(request);
      request = 0;
    });
    watch.observe(frame);

    return () => {
      cancelAnimationFrame(request);
      watch.disconnect();
      wake.current = () => undefined;
      observer.disconnect();
      frame.removeEventListener("pointermove", onMove);
      frame.removeEventListener("pointerleave", onLeave);
      plane.style.visibility = plane.style.opacity = "";
      setCast([]);
    };
  }, [calm, built]);

  const step = useCallback(
    (by: number) => goTo.current((index + by + reel.length) % reel.length),
    [index],
  );
  const { project, fact } = reel[index]!;

  return (
    <section
      ref={sectionRef}
      aria-label="My work, one project after another"
      className="mt-[calc(var(--unit)*2)]"
    >
      <CornerCells icon={Clapperboard} className="ml-auto" />

      <div className="relative bg-paper/70 px-[calc(var(--unit)*0.36)] pt-[calc(var(--unit)*0.36)]">
        <BoxLines />
        <Link
          href={`/projects/${project.slug}`}
          // The button below is the real link. This is for the mouse.
          tabIndex={-1}
          aria-hidden
          className="block"
        >
          <div
            ref={frameRef}
            data-cover-area
            className="relative aspect-square overflow-hidden rounded-lg bg-ink [container-type:size] md:aspect-[2/1]"
          >
            <div className="absolute inset-0 [perspective:120cqw]">
              {built ? <Wall ref={wallRef} /> : null}
              {cast.map((i) => (
                <Layer
                  key={reel[i]!.project.slug}
                  ref={(element) => {
                    layers.current[i] = element;
                  }}
                  index={i}
                  still={calm}
                  hold={!running || waiting === i}
                />
              ))}
            </div>
          </div>
        </Link>

        <div className="flex gap-1 md:gap-2">
          {reel.map((shot, i) => (
            <button
              key={shot.project.slug}
              type="button"
              aria-label={`Show ${shot.project.title}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => goTo.current(i)}
              className="group h-[calc(var(--unit)*0.36)] min-h-6 flex-1"
            >
              <span className="block h-[3px] bg-[#d6d5d2] transition-colors duration-200 group-hover:bg-[#8b8a85]">
                <span
                  ref={(element) => {
                    bars.current[i] = element;
                  }}
                  className={cn(
                    "block h-full origin-left bg-ink",
                    calm && i === index && cast.length ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4">
        <p className="grid-b col-span-2 flex h-unit items-center justify-between gap-4 bg-paper px-[calc(var(--unit)*0.36)]">
          <span
            key={project.slug}
            className="swap-in whitespace-nowrap text-[clamp(1.125rem,1.63vw,1.875rem)] font-semibold tracking-[-0.03em]"
          >
            {project.title}
          </span>
          <span
            key={fact}
            className="swap-in whitespace-nowrap text-[clamp(0.8125rem,1.1vw,1.25rem)] text-[#5c5b57]"
            style={{ "--delay": "80ms" } as React.CSSProperties}
          >
            {fact}
          </span>
        </p>
        <div className="grid grid-cols-3">
          <Control label="Previous project" onClick={() => step(-1)}>
            <ArrowLeft strokeWidth={1.5} />
          </Control>
          <Control
            label={paused ? "Play" : "Pause"}
            onClick={() => setPaused(!paused)}
            disabled={calm}
          >
            {paused || calm ? <Play strokeWidth={1.5} /> : <Pause strokeWidth={1.5} />}
          </Control>
          <Control label="Next project" onClick={() => step(1)}>
            <ArrowRight strokeWidth={1.5} />
          </Control>
        </div>
        <BrutalButton
          href={`/projects/${project.slug}`}
          label="Full story"
          icon={ArrowUpRight}
        />
      </div>
    </section>
  );
}

function Control({
  label,
  className,
  ...props
}: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "grid-b grid h-unit place-items-center bg-paper transition-colors duration-200 hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:text-[#a3a29d] [&>svg]:h-6 [&>svg]:w-6",
        className,
      )}
      {...props}
    />
  );
}

/** One project's cover, over its still picture. The film moves it about. */
const Layer = React.forwardRef<
  HTMLDivElement,
  { index: number; hold: boolean; still: boolean }
>(function Layer({ index, hold, still }, ref) {
  const { project, from } = reel[index]!;
  const time = useMemo(() => ({ from, hold }), [from, hold]);
  return (
    <div
      ref={ref}
      className="absolute left-1/2 top-1/2 h-full w-full origin-[0_0] overflow-hidden"
      style={still ? { transform: "translate(-50%, -50%)" } : { opacity: 0 }}
    >
      <Image src={project.image} alt="" fill sizes="90vw" className="object-cover" />
      <CoverTime.Provider value={time}>
        <LiveCover slug={project.slug} />
      </CoverTime.Provider>
    </div>
  );
});

const Wall = React.memo(
  React.forwardRef<HTMLDivElement>(function Wall(_, ref) {
    return (
      <div
        ref={ref}
        data-paused=""
        className="absolute left-1/2 top-1/2 flex origin-[0_0] gap-[1.6cqw]"
        style={{ transform: view(flight(null, null, 0, 2), { x: 0, y: 0 }) }}
      >
        {wall.map((screens, column) => (
          <div
            key={column}
            className="wall-column flex h-max w-[17cqw] shrink-0 flex-col"
            style={{ "--speed": `${38 + ((column * 7) % 5) * 5}s` } as React.CSSProperties}
          >
            {/* Three times over: one lap to drift through, and spare at both
                ends. Spacing is padding, which keeps the laps the same length. */}
            {COPIES.map((copy) =>
              screens.map((screen, row) => (
                <div key={`${copy}-${row}`} className="pb-[1.6cqw]">
                  <Image
                    src={screen}
                    alt=""
                    sizes="(min-width: 768px) 17vw, 20vw"
                    className="aspect-[9/19] h-auto w-full rounded-[1.8cqw] object-cover object-top"
                  />
                </div>
              )),
            )}
          </div>
        ))}
      </div>
    );
  }),
);
