"use client";
import { ArrowLeft, ArrowRight, Headphones, Pause, Play } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { BrutalButton } from "~/components/ui/brutal-button";
import { cn } from "~/lib/utils";
import type { Song } from "~/lib/on-repeat";

/** Degrees a second: 33⅓ turns a minute, like the real thing. */
const TURNING = 200;
/** How long a record plays before the next one goes on, in seconds. */
const SIDE = 26;
/** Where the arm sits, in degrees: off the record, at its edge, by the label. */
const ARM = { off: -6, start: 13, end: 27 };

/**
 * A record for each song, with its cover on the label. Take hold of the record
 * and it turns with you; let go fast and it keeps going for a moment.
 */
export function RecordPlayer({ songs }: { songs: Song[] }) {
  const deckRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const armRef = useRef<SVGGElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  /** The arm is up while a record is being swapped. */
  const [swapping, setSwapping] = useState(false);
  const onScreen = useInView(deckRef);
  // Off for the first render, which has to match the server's.
  const reduceMotion = useReducedMotion();
  const [calm, setCalm] = useState(false);
  useEffect(() => setCalm(!!reduceMotion), [reduceMotion]);
  const song = songs[index]!;
  const next = songs[(index + 1) % songs.length]!;

  const swap = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => swap.current.forEach(clearTimeout), []);
  const change = useCallback(
    (by: number) => {
      const next = (i: number) => (i + by + songs.length) % songs.length;
      if (calm) return setIndex(next);
      swap.current.forEach(clearTimeout);
      setSwapping(true);
      swap.current = [
        setTimeout(() => setIndex(next), 240),
        setTimeout(() => setSwapping(false), 900),
      ];
    },
    [songs.length, calm],
  );

  const turning = !paused && !swapping;
  const state = useRef({ turning, change });
  state.current = { turning, change };
  const played = useRef(0);
  useEffect(() => {
    played.current = 0;
  }, [index]);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck || !onScreen) return;
    if (calm) {
      armRef.current?.setAttribute("transform", `rotate(${ARM.start} 84 15)`);
      return;
    }

    let angle = 0;
    let speed = 0;
    let arm = ARM.off;
    /** Where the hand on the record is, in degrees around its middle. */
    let hand: number | null = null;
    let turned = 0;

    const around = (event: PointerEvent) => {
      const rect = discRef.current!.getBoundingClientRect();
      return (
        (Math.atan2(
          event.clientY - rect.top - rect.height / 2,
          event.clientX - rect.left - rect.width / 2,
        ) *
          180) /
        Math.PI
      );
    };
    const onDown = (event: PointerEvent) => {
      if (event.button || !discRef.current?.contains(event.target as Node)) return;
      hand = around(event);
      deck.setPointerCapture(event.pointerId);
    };
    const onMove = (event: PointerEvent) => {
      if (hand === null || !discRef.current) return;
      const now = around(event);
      // The short way round, across the join at 180 degrees.
      turned += ((now - hand + 540) % 360) - 180;
      hand = now;
    };
    const onUp = () => {
      hand = null;
    };
    deck.addEventListener("pointerdown", onDown);
    deck.addEventListener("pointermove", onMove);
    deck.addEventListener("pointerup", onUp);
    deck.addEventListener("pointercancel", onUp);

    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      frame = requestAnimationFrame(step);
      const dt = Math.max(0.001, Math.min((now - last) / 1000, 0.05));
      last = now;
      const { turning, change } = state.current;

      if (hand !== null) {
        angle += turned;
        speed += (turned / dt - speed) * (1 - Math.exp(-dt * 18));
        turned = 0;
      } else {
        speed += ((turning ? TURNING : 0) - speed) * (1 - Math.exp(-dt * 2.6));
        angle += speed * dt;
        if (turning) played.current += dt;
      }
      if (discRef.current) discRef.current.style.transform = `rotate(${angle % 360}deg)`;

      const along = Math.min(1, played.current / SIDE);
      const rest = turning || hand !== null ? ARM.start + (ARM.end - ARM.start) * along : ARM.off;
      arm += (rest - arm) * (1 - Math.exp(-dt * 7));
      armRef.current?.setAttribute("transform", `rotate(${arm.toFixed(2)} 84 15)`);

      if (turning && hand === null && along === 1) {
        played.current = 0;
        change(1);
      }
    });

    return () => {
      cancelAnimationFrame(frame);
      deck.removeEventListener("pointerdown", onDown);
      deck.removeEventListener("pointermove", onMove);
      deck.removeEventListener("pointerup", onUp);
      deck.removeEventListener("pointercancel", onUp);
    };
  }, [onScreen, calm]);

  return (
    <div>
      <div className="grid-b">
        <div ref={deckRef} className="relative aspect-[4/3] overflow-hidden bg-ink [container-type:size]">
          <AnimatePresence initial={false}>
            <motion.div
              key={song.id}
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0"
            >
              {/* The room takes its colour from the cover. */}
              <Image
                src={song.cover}
                alt=""
                fill
                sizes="64px"
                className="scale-150 object-cover opacity-90 blur-[40px] saturate-150"
              />
            </motion.div>
          </AnimatePresence>

          {/* The next cover, fetched early so its label is on when it lands. */}
          <Label
            key={next.id}
            song={next}
            alt=""
            loading={onScreen ? "eager" : "lazy"}
            className="invisible"
          />

          <div className="absolute left-[8cqw] top-1/2 h-[88cqh] w-[88cqh] -translate-y-1/2">
            <AnimatePresence initial={false}>
              <motion.div
                key={song.id}
                initial={{ transform: "translate(150%, 0%)" }}
                animate={{ transform: "translate(0%, 0%)" }}
                exit={{ transform: "translate(0%, 125%)" }}
                transition={{ type: "spring", duration: 0.75, bounce: 0.14 }}
                className="absolute inset-0"
              >
                <Disc ref={discRef} song={song} draggable={!calm} />
              </motion.div>
            </AnimatePresence>
          </div>

          <svg
            aria-hidden
            viewBox="0 0 100 75"
            className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_1.2cqw_1cqw_rgba(0,0,0,0.45)]"
          >
            <circle cx="84" cy="15" r="7.2" fill="#0f0f0f" />
            <circle cx="84" cy="15" r="4.6" fill="none" stroke="#f8f8f8" strokeWidth="0.5" />
            <g ref={armRef} transform={`rotate(${ARM.off} 84 15)`}>
              <path d="M84 6v44l-9.4 12.4" fill="none" stroke="#f8f8f8" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
              <rect x="81.4" y="2.6" width="5.2" height="6" rx="0.8" fill="#f8f8f8" />
              <rect x="-2.3" y="-1" width="4.6" height="8.4" rx="0.8" transform="translate(75.2 61.6) rotate(37)" fill="#f8f8f8" />
            </g>
            <circle cx="84" cy="15" r="1.9" fill="#f8f8f8" />
          </svg>
        </div>
      </div>

      <div aria-live={paused ? "polite" : "off"} className="grid-b bg-paper px-[calc(var(--unit)*0.36)] py-[calc(var(--unit)*0.3)]">
        <p key={`${song.id}-title`} className="swap-in truncate text-[clamp(1.125rem,1.63vw,1.875rem)] font-semibold leading-tight tracking-[-0.03em]">
          {song.title}
        </p>
        <p key={song.id} className="swap-in mt-1 truncate text-[clamp(0.875rem,1.1vw,1.25rem)] text-[#5c5b57]" style={{ "--delay": "80ms" } as React.CSSProperties}>
          {song.artist}
        </p>
      </div>

      <div className="grid grid-cols-2">
        <div className="grid grid-cols-3">
          <Control label="Previous song" onClick={() => change(-1)}>
            <ArrowLeft strokeWidth={1.5} />
          </Control>
          <Control label={paused ? "Start the record" : "Stop the record"} onClick={() => setPaused(!paused)} disabled={calm}>
            {paused || calm ? <Play strokeWidth={1.5} /> : <Pause strokeWidth={1.5} />}
          </Control>
          <Control label="Next song" onClick={() => change(1)}>
            <ArrowRight strokeWidth={1.5} />
          </Control>
        </div>
        <BrutalButton href={song.href} label="Listen" icon={Headphones} external />
      </div>
    </div>
  );
}

/** Black, with grooves, and the cover where the label goes. */
const Disc = React.forwardRef<HTMLDivElement, { song: Song; draggable: boolean }>(
  function Disc({ song, draggable }, ref) {
    return (
      <div className="absolute inset-0 rounded-full shadow-[0_2cqw_6cqw_rgba(0,0,0,0.45)]">
        <div
          ref={ref}
          className={cn(
            "absolute inset-0 rounded-full bg-[#0d0d0d]",
            draggable && "cursor-grab touch-pan-y active:cursor-grabbing",
          )}
          style={{
            backgroundImage:
              "radial-gradient(circle closest-side, transparent 61%, #000 61.4% 62.6%, transparent 63%, transparent 80%, #000 80.4% 81.4%, transparent 81.8%), repeating-radial-gradient(circle closest-side, #0c0c0c 0 0.55%, #222 0.8% 1.1%)",
          }}
        >
          <Label
            song={song}
            alt={`Cover of ${song.title} by ${song.artist}`}
            className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[0.5cqw] border-[#0d0d0d]"
          />
          <span className="absolute left-1/2 top-1/2 h-[3.4%] w-[3.4%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper shadow-[inset_0_0_0_0.25cqw_#0d0d0d]" />
        </div>
        {/* Light on the grooves. It stays put while the record turns. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 28deg, transparent 0 4%, rgba(255,255,255,.26) 9%, transparent 15% 50%, rgba(255,255,255,.17) 58%, transparent 65%)",
            maskImage: "radial-gradient(circle closest-side, transparent 48%, #000 49%)",
            WebkitMaskImage: "radial-gradient(circle closest-side, transparent 48%, #000 49%)",
          }}
        />
      </div>
    );
  },
);

/** The middle of the cover: a square, since albums are and videos aren't. */
function Label({
  song,
  alt,
  className,
  ...props
}: { song: Song } & Omit<React.ComponentProps<typeof Image>, "src">) {
  return (
    <Image
      src={song.cover}
      alt={alt}
      width={1280}
      height={720}
      sizes="(min-width: 768px) 34vw, 60vw"
      draggable={false}
      className={cn("absolute h-[47%] w-[47%] object-cover", className)}
      {...props}
    />
  );
}

function Control({ label, ...props }: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid-b grid h-unit place-items-center bg-paper transition-colors duration-200 hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:text-[#a3a29d] [&>svg]:h-6 [&>svg]:w-6"
      {...props}
    />
  );
}
