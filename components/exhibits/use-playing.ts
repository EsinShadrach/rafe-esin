import { useInView, useReducedMotion } from "motion/react";
import type { RefObject } from "react";

/** Whether a demo should run by itself: on screen, and motion is welcome. */
export function usePlaying(ref: RefObject<HTMLElement>) {
  const onScreen = useInView(ref, { amount: 0.35 });
  const reduceMotion = useReducedMotion();
  return onScreen && !reduceMotion;
}
