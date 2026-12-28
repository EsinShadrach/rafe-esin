"use client";
import { motion, useReducedMotion, useSpring } from "motion/react";
import React from "react";
import { FOLLOW_SPRING } from "~/lib/motion";
import { cn } from "~/lib/utils";

/** How far the face lifts off its plate, and how far it leans to the cursor. */
const LIFT = 12;
const LEAN = 5;

/**
 * A face on a solid plate. On hover the face lifts up and right, leaving the
 * plate as a hard shadow, and leans a little towards the cursor.
 *
 * The plate never moves and is what listens, so the face can't slide out from
 * under the cursor. A spring moves the face: a CSS transition would restart on
 * every pointer move, which shows up as a shake.
 */
export function LiftPlate({
  children,
  className,
  faceClassName,
}: {
  children: React.ReactNode;
  className?: string;
  faceClassName?: string;
}) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, FOLLOW_SPRING);
  const y = useSpring(0, FOLLOW_SPRING);

  const lean = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    // Clamped: the lifted face pokes out past the plate, and still counts.
    const across = clamp((event.clientX - rect.left) / rect.width) - 0.5;
    const down = clamp((event.clientY - rect.top) / rect.height) - 0.5;
    x.set(LIFT + across * LEAN * 2);
    y.set(-LIFT + down * LEAN * 2);
  };

  const settle = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div onPointerMove={lean} onPointerLeave={settle} className={className}>
      <motion.div
        style={{ x, y }}
        // Its own layer only while hovered: at rest that can put its edges half
        // a pixel off the grid lines.
        className={cn("h-full [div:hover>&]:will-change-transform", faceClassName)}
      >
        {children}
      </motion.div>
    </div>
  );
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));
