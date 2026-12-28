"use client";
import { useInView } from "motion/react";
import React, { useRef } from "react";

/** A section whose looping animations stop while it's out of sight. */
export function RestOffScreen(props: React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const onScreen = useInView(ref);
  return <section ref={ref} data-paused={!onScreen || undefined} {...props} />;
}
