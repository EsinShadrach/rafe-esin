"use client";
import { useInView, useReducedMotion } from "motion/react";
import React, { useEffect, useRef } from "react";
import { cn } from "~/lib/utils";

const LAYERS = 12;
/** Depths and reach in em, so the effect scales with the type. */
const REST = 0.08;
const PEAK = 0.17;
const REACH = 1.25;
const STIFFNESS = 260;
const DAMPING = 21;
/** Every so often a ripple runs through the word, so it invites a hover. */
const RIPPLE_EVERY = 5200;

/**
 * A word of 3D block letters. Each letter's depth is a spring: letters near the
 * cursor pull out of the page, their neighbours follow part of the way, and
 * they all bounce back when it leaves. Left alone, a ripple runs through the
 * word every few seconds.
 *
 * Decorative only (aria-hidden). `DisplayHeading` supplies the real text.
 */
export function ExtrudedWord({
  text,
  dark,
  delay = 0,
}: {
  text: string;
  /** For black surfaces: white sides, black faces. */
  dark?: boolean;
  /** Milliseconds to wait before the letters first pop out. */
  delay?: number;
}) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(rootRef, { once: true, amount: 0.5 });
  const onScreen = useInView(rootRef);
  const onScreenRef = useRef(onScreen);
  onScreenRef.current = onScreen;
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !inView) return;

    const letters = Array.from(root.children, (element) => ({
      element: element as HTMLElement,
      face: element.lastElementChild as HTMLElement,
      depth: 0,
      velocity: 0,
      target: 0,
    }));

    if (reduceMotion) {
      letters.forEach((l) => l.element.style.setProperty("--d", `${REST}`));
      return;
    }

    let frame = 0;
    let last = 0;

    const step = (now: number) => {
      // Clamped so a background tab doesn't come back to one giant step.
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let moving = false;

      for (const l of letters) {
        l.velocity +=
          ((l.target - l.depth) * STIFFNESS - l.velocity * DAMPING) * dt;
        l.depth += l.velocity * dt;

        if (
          Math.abs(l.target - l.depth) < 0.0004 &&
          Math.abs(l.velocity) < 0.004
        ) {
          l.depth = l.target;
          l.velocity = 0;
        } else {
          moving = true;
        }
        l.element.style.setProperty("--d", l.depth.toFixed(4));
        // The letter pulled out furthest passes in front of its neighbours.
        l.face.style.zIndex = `${1 + Math.max(0, Math.round(l.depth * 100))}`;
      }

      frame = moving ? requestAnimationFrame(step) : 0;
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    const timers = letters.map((l, index) =>
      window.setTimeout(() => {
        l.target = REST;
        wake();
      }, delay + index * 60),
    );

    let hovering = false;

    const ripple = window.setInterval(() => {
      if (hovering || !onScreenRef.current || document.hidden) return;
      letters.forEach((l, index) => {
        timers.push(
          window.setTimeout(() => {
            if (!hovering) l.target = PEAK;
            wake();
          }, index * 70),
          window.setTimeout(() => {
            if (!hovering) l.target = REST;
            wake();
          }, index * 70 + 150),
        );
      });
    }, RIPPLE_EVERY);

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hovering = true;
      const em = parseFloat(getComputedStyle(root).fontSize);
      for (const l of letters) {
        const rect = l.element.getBoundingClientRect();
        const distance = Math.hypot(
          event.clientX - (rect.left + rect.width / 2),
          event.clientY - (rect.top + rect.height / 2),
        );
        const pull = Math.max(0, 1 - distance / (REACH * em));
        l.target = REST + (PEAK - REST) * pull;
      }
      wake();
    };

    const onLeave = () => {
      hovering = false;
      letters.forEach((l) => (l.target = REST));
      wake();
    };

    // The whole heading listens, so letters react as the cursor approaches.
    const area = root.closest<HTMLElement>("[data-extrude-area]") ?? root;
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);

    return () => {
      window.clearInterval(ripple);
      timers.forEach((timer) => window.clearTimeout(timer));
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [inView, reduceMotion, delay]);

  return (
    <span
      ref={rootRef}
      aria-hidden
      className={cn("extruded", dark && "extruded-dark")}
    >
      {Array.from(text, (char, index) => (
        <span key={index} className="extruded-char">
          {Array.from({ length: LAYERS }, (_, layer) => (
            <span
              key={layer}
              className="extruded-layer"
              style={{ "--k": layer / LAYERS } as React.CSSProperties}
            >
              {char}
            </span>
          ))}
          <span className="extruded-face">
            <span>{char}</span>
            <span>{char}</span>
          </span>
        </span>
      ))}
    </span>
  );
}
