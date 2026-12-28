"use client";
import { useInView, useReducedMotion } from "motion/react";
import localFont from "next/font/local";
import React, { useEffect, useRef, useState } from "react";
import { CoverStage } from "~/components/covers/cover-stage";
import { cn } from "~/lib/utils";
import s from "./her-safe-space-cover.module.css";
import { LitLetters } from "./light";
import { useCoverTime, useLetGo } from "../cover-time";
import { answer, LOOP, steps, voices, voicesAt } from "./voices";

// The app's own typeface, and one that has every letter these languages need.
const interTight = localFont({
  src: "../../../app/fonts/InterTight-SemiBold.woff2",
  weight: "600",
  preload: false,
});

/** Moments worth freezing on: the question, and the answer. */
const ASKING = 1.6;
const ANSWERED = 13;

/**
 * HerSafeSpace's cover: one question in the seven languages its assistant
 * speaks, lit from behind, until the answer turns the light on. `voices.ts`
 * says what happens when and `light.ts` draws the letters.
 */
export function HerSafeSpaceCover({
  still,
}: {
  /** Freeze at this second of the loop instead of playing. */
  still?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lettersRef = useRef<LitLetters>();
  const film = useCoverTime();
  const timeRef = useRef(film?.from ?? 0);
  const holdRef = useRef(false);
  holdRef.current = film?.hold ?? false;
  const [state, setState] = useState<"loading" | "ready" | "flat">("loading");

  const near = useInView(rootRef, { once: true, margin: "600px 0px" });
  const inView = useInView(rootRef, { amount: 0.2 });
  const onScreen = !!film || inView;
  const reduceMotion = useReducedMotion();
  const freezeAt =
    state === "flat" ? ANSWERED : still ?? (reduceMotion ? ASKING : undefined);

  useLetGo(canvasRef);

  // The letters are drawn to a texture, so their font has to be there first.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!near || !canvas || lettersRef.current) return;
    let gone = false;
    const font = getComputedStyle(canvas).fontFamily;
    document.fonts
      .load(`600 40px ${font}`, voices.map((v) => v.says + v.asks).join(""))
      .catch(() => undefined)
      .then(() => {
        if (gone) return;
        lettersRef.current = new LitLetters(canvas, font);
        setState(lettersRef.current.works ? "ready" : "flat");
      });
    return () => {
      gone = true;
    };
  }, [near]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const letters = lettersRef.current;
    if (!root || !canvas || !letters || state === "loading") return;
    if (!onScreen && freezeAt === undefined) return;

    const names = root.querySelectorAll<HTMLElement>("[data-language]");
    const show = (t: number, time: number, light: { x: number; y: number }) => {
      const now = voicesAt(t);
      letters.draw(now, time, light);
      root.style.setProperty("--day", now.day.toFixed(3));
      root.toggleAttribute("data-answered", now.answered);
      names.forEach((name, i) =>
        name.toggleAttribute("data-on", now.asking && i === now.voice),
      );
    };

    const freeze = () => {
      if (freezeAt !== undefined) show(freezeAt, freezeAt, drift(freezeAt));
    };
    const resize = new ResizeObserver(() => {
      letters.resize();
      freeze();
    });
    resize.observe(canvas);
    if (freezeAt !== undefined) return () => resize.disconnect();

    // Left alone the light drifts. Under a cursor it follows.
    const area = root.closest<HTMLElement>("[data-cover-area]") ?? root;
    const cursor = { x: 0.5, y: 0.5, held: 0 };
    const target = { x: 0.5, y: 0.5, held: 0 };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = root.getBoundingClientRect();
      const clamp = (n: number) => Math.max(0, Math.min(1, n));
      target.x = clamp((event.clientX - rect.left) / rect.width);
      target.y = clamp((event.clientY - rect.top) / rect.height);
      if (cursor.held < 0.01) {
        cursor.x = target.x;
        cursor.y = target.y;
      }
      target.held = 1;
    };
    const onLeave = () => {
      target.held = 0;
    };
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);

    let last = performance.now();
    let drawn = false;
    let frame = requestAnimationFrame(function step(now) {
      frame = requestAnimationFrame(step);
      // Clamped so coming back to the tab doesn't skip half the story.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (holdRef.current && drawn) return;
      drawn = true;
      if (!holdRef.current) timeRef.current += dt;
      const follow = 1 - Math.exp(-dt * 9);
      cursor.x += (target.x - cursor.x) * follow;
      cursor.y += (target.y - cursor.y) * follow;
      cursor.held += (target.held - cursor.held) * (1 - Math.exp(-dt * 5));
      const free = drift(timeRef.current);
      show(timeRef.current % LOOP, timeRef.current, {
        x: free.x + (cursor.x - free.x) * cursor.held,
        y: free.y + (cursor.y - free.y) * cursor.held,
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [onScreen, freezeAt, state]);

  return (
    <CoverStage className={cn(interTight.className, s.stage)}>
      <div
        ref={rootRef}
        className={s.root}
        data-ready={state === "loading" ? undefined : true}
      >
        <canvas ref={canvasRef} className={s.light} />

        <div className={s.kemi}>
          <svg viewBox="0 0 40 39" fill="currentColor" fillRule="evenodd">
            <path d={HOUSE} />
          </svg>
          Kemi
        </div>

        <div className={s.answer}>
          <p>
            {answer.split(" ").map((word, i) => (
              <React.Fragment key={i}>
                <span style={{ "--i": i } as React.CSSProperties}>{word}</span>{" "}
              </React.Fragment>
            ))}
          </p>
          <ol>
            {steps.map((step, i) => (
              <li key={step} style={{ "--i": i } as React.CSSProperties}>
                <b>{i + 1}</b>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className={s.languages}>
          {voices.map(({ language }) => (
            <span key={language} data-language>
              {language}
            </span>
          ))}
        </div>
      </div>
    </CoverStage>
  );
}

/** Where the light wanders when nobody is holding it. */
const drift = (time: number) => ({
  x: 0.5 + Math.sin(time * 0.55 - 0.9) * 0.34,
  y: 0.46 + Math.cos(time * 0.43) * 0.2,
});

/** The house from HerSafeSpace's logo. */
const HOUSE =
  "M17.99 4.67C18.48 4.93 19.52 6.13 20 6.6C24.01 10.51 27.95 14.63 31.96 18.56C32.51 19.1 37.21 24.18 38.58 23.87C39.54 23.64 40.23 22.63 39.93 21.5C39.75 20.86 33.7 14.94 33.06 14.34C32.52 13.83 32.67 13.72 32.67 12.77L32.67 4.79C32.58 3.26 31.51 3.25 30.12 3.25C29.17 3.26 27.12 3.05 26.41 3.5C25.4 4.13 25.79 5.6 25.71 6.88C25.23 6.64 21.18 2.41 20.35 1.62C19.63 0.94 18.51 -0.74 16.92 0.37L3.45 13.82C2.55 14.74 1.7 15.56 0.79 16.47C0.35 16.91 -0.09 17.36 0.02 18.28C0.1 18.96 0.57 19.55 1.16 19.78C2.66 20.38 3.51 19.04 4.48 18.09L17.99 4.67L17.99 4.67ZM15.94 23.81C15.98 23.18 15.91 22.47 15.67 21.65C15.06 21.82 14.78 21.6 14.2 21.51L14.22 21.41C14.22 21.4 14.21 21.38 14.21 21.37C14.21 21.37 14.21 21.35 14.21 21.34L14.65 21.34C13.48 20.38 14.36 21.39 13.22 19.94C13.26 20.15 13.34 20.37 13.39 20.6C13.58 21.5 13.74 21.32 13.51 22.92C13.38 22.95 13.54 22.62 13.36 23.01C13.29 23.17 13.28 23.31 13.28 23.44C14.13 23.26 15.06 23.35 15.94 23.81L15.94 23.81ZM9.91 28.62C9.87 28.6 9.82 28.58 9.75 28.56C9.28 28.4 7.32 28.75 7.21 26.19C7.55 26.42 7.89 26.88 8.59 26.64C8.84 26.56 9.02 26.39 9.18 26.24C9.4 26.04 9.46 25.86 9.49 25.55C9.35 25.56 8.47 26.48 7.51 25.79C8.01 25.76 9.16 25.53 9.01 24.89C8.69 24.96 8.59 25.16 8.26 25.25C8.48 25.11 8.68 24.92 8.88 24.81C8.69 23.53 8.04 23.86 8.94 21.73C9.04 21.48 9.06 21.4 9.15 21.14C9.37 20.51 9.03 19.58 8.84 18.55C8.78 18.18 8.83 17.53 8.77 17.07C8.68 16.37 8.76 16.41 8.92 15.78C9.09 15.1 9.13 15.2 9.48 14.77C9.76 14.53 9.82 14.43 10.16 14.22C11.18 13.61 11.02 13.83 11.9 13.56C12.42 13.4 12.22 13.37 12.93 13.38C13.25 12.8 14.15 11.52 14.59 10.92C15.1 10.24 18.19 9.1 19.72 9.4C20.23 9.51 21.34 9.91 21.71 10.14C22 10.33 22.18 10.59 22.47 10.78C22.79 10.99 22.95 11.09 23.14 11.45C23.24 11.64 23.26 11.77 23.35 11.97C23.55 12.42 23.74 12.36 24.03 13.29C24.52 14.89 23.99 15.45 24.62 15.7L24.81 15.79C25.03 15.98 24.8 15.86 25.17 15.96C24.98 16.13 24.81 16.19 24.68 16.32C25.05 16.88 26.75 17.79 25.61 18.34C25.2 18.54 25.09 18.48 24.96 18.95C25.84 19.34 25.2 19.9 25.17 19.97C25.08 20.19 25.16 20.16 25.1 20.36C25.01 20.61 24.86 20.51 24.79 21C24.73 21.47 25.08 22.16 24.69 22.62C24.24 23.16 22.13 22.71 21.29 22.83C21.08 23.08 20.97 23.38 20.9 23.7C24.07 22.26 27.91 25.48 26.49 29.41C26.09 30.52 25.21 31.23 24.62 31.87L18.31 38.41L14.57 34.56C13.38 33.19 10.67 30.91 10.1 29.33C10.02 29.09 9.95 28.85 9.91 28.62V28.62Z";
