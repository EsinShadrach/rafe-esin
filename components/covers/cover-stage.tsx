"use client";
import {
  motion,
  useInView,
  useReducedMotion,
  useSpring,
} from "motion/react";
import React, { useEffect, useRef } from "react";
import { FOLLOW_SPRING } from "~/lib/motion";
import { cn } from "~/lib/utils";
import { useCoverTime } from "./cover-time";

/**
 * Frame for a living cover. Feeds the cursor position to its layers as --px
 * and --py (on a spring, so they drift rather than snap), and pauses their
 * animations off screen.
 *
 * It listens on the nearest `[data-cover-area]`, so hovering a card's title
 * bar moves the picture too.
 */
export function CoverStage({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useInView(ref);
  const film = useCoverTime();
  const reduceMotion = useReducedMotion();
  const px = useSpring(0, FOLLOW_SPRING);
  const py = useSpring(0, FOLLOW_SPRING);

  useEffect(() => {
    const stage = ref.current;
    const area = stage?.closest<HTMLElement>("[data-cover-area]") ?? stage;
    if (!stage || !area || reduceMotion) return;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = stage.getBoundingClientRect();
      px.set(clamp(((event.clientX - rect.left) / rect.width) * 2 - 1));
      py.set(clamp(((event.clientY - rect.top) / rect.height) * 2 - 1));
    };
    const onLeave = () => {
      px.set(0);
      py.set(0);
    };

    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    return () => {
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [reduceMotion, px, py]);

  return (
    <motion.div
      ref={ref}
      aria-hidden
      data-paused={!onScreen || film?.hold || undefined}
      className={cn("cover", className)}
      style={{ ...style, "--px": px, "--py": py } as StageStyle}
    >
      {children}
    </motion.div>
  );
}

// motion animates custom properties, but its types don't list them.
type StageStyle = React.ComponentProps<typeof motion.div>["style"];

const clamp = (n: number) => Math.max(-1, Math.min(1, n));
