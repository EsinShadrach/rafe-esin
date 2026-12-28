"use client";
import { useInView } from "motion/react";
import React, { useRef } from "react";

/**
 * Sets `data-visible` once the element scrolls into view. The reveal styles in
 * globals.css (display headings, wipes, box lines) all key off it.
 */
export function InView({
  amount = 0.25,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, amount });

  return (
    <div ref={ref} data-visible={visible || undefined} {...props}>
      {children}
    </div>
  );
}
