"use client";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import React, { useRef } from "react";

/**
 * Offsets its children vertically (in grid units) and lets that offset change
 * as they cross the screen, so neighbours slide past each other. Vertical only:
 * side edges stay on the grid lines. Desktop only, too.
 */
export function ScrollDrift({
  drop,
  drift,
  children,
}: {
  /** Resting offset, reached mid-screen. */
  drop: number;
  /** How far it travels either side of that. */
  drift: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const travel = reduceMotion ? 0 : drift;
  const offset = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [drop + travel, drop, Math.max(0, drop - travel * 0.4)],
  );

  return (
    <div ref={ref} className="h-full">
      <motion.div
        style={{ "--drift": offset } as React.ComponentProps<typeof motion.div>["style"]}
        className="h-full md:[transform:translateY(calc(var(--drift)*var(--unit)))]"
      >
        {children}
      </motion.div>
    </div>
  );
}
