"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import React from "react";
import { LiveCover } from "~/components/covers/live-cover";
import { cn } from "~/lib/utils";
import type { Project } from "~/lib/projects";
import styles from "./stamp.module.css";

/** A project's moving cover, as a stamp. Changing it peels the old one off. */
export const Stamp = React.memo(function Stamp({ project }: { project: Project }) {
  const reduceMotion = useReducedMotion();
  return (
    <span className="relative grid [&>*]:[grid-area:1/1]">
      <AnimatePresence initial={false}>
        <motion.span
          key={project.slug}
          initial={reduceMotion ? false : { opacity: 0, scale: 1.25, rotate: -5 }}
          animate={{ opacity: 1, scale: 1, rotate: 2.5, zIndex: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: { duration: 0 } }
              : { opacity: 0, x: 46, y: -58, rotate: 24, zIndex: 2 }
          }
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className={cn("block", styles.lift)}
        >
          <span className={cn("block", styles.paper)}>
            <span className="relative block h-[86%] overflow-hidden bg-ink">
              <Image
                src={project.image}
                alt=""
                fill
                sizes="16rem"
                className="object-cover"
              />
              <LiveCover slug={project.slug} />
            </span>
            <span className="flex h-[14%] items-end justify-between text-[clamp(0.625rem,0.74vw,0.875rem)] font-bold leading-none tracking-[-0.01em] text-ink">
              <span>{project.title}</span>
              <span>Nigeria</span>
            </span>
          </span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
});

/** Lands on the stamp the moment you send. */
export function Postmark({ when }: { when: Date }) {
  const reduceMotion = useReducedMotion();
  const part = (options: Intl.DateTimeFormatOptions) =>
    when.toLocaleString("en-GB", { timeZone: "Africa/Lagos", ...options });
  return (
    <motion.svg
      viewBox="0 0 250 120"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      aria-hidden
      initial={reduceMotion ? false : { opacity: 0, scale: 1.9, rotate: -2 }}
      animate={{ opacity: 1, scale: 1, rotate: -11 }}
      transition={{ type: "spring", stiffness: 620, damping: 30 }}
      className="pointer-events-none absolute -left-[34%] bottom-[20%] z-10 w-[122%] text-ink"
    >
      {/* Ink over a pale halo, so it reads on any stamp. */}
      {["#f8f8f8", "currentColor"].map((stroke, layer) => (
        <path
          key={stroke}
          d={[34, 47, 60, 73, 86]
            .map((y) => `M116 ${y}c12-9 22-9 33 0s22 9 33 0 22-9 33 0 20 8 30 1`)
            .join("")}
          stroke={stroke}
          strokeWidth={layer ? 2.4 : 6}
        />
      ))}
      <circle cx="60" cy="60" r="56" fill="#f8f8f8" />
      <circle cx="60" cy="60" r="37" />
      <path id="postmark-rim" d="M60 104.5a44.5 44.5 0 1 1 .1 0" stroke="none" />
      <g fill="currentColor" stroke="none" fontWeight={700}>
        <text fontSize="12.5" letterSpacing="1.9">
          <textPath href="#postmark-rim" startOffset="50%" textAnchor="middle">
            TO SHADRACH · NIGERIA
          </textPath>
        </text>
        <text x="60" y="51" fontSize="11" textAnchor="middle">
          {part({ day: "2-digit", month: "short" }).toUpperCase()}
        </text>
        <text x="60" y="66.5" fontSize="15" textAnchor="middle">
          {part({ hour: "2-digit", minute: "2-digit" })}
        </text>
        <text x="60" y="79" fontSize="11" textAnchor="middle">
          {part({ year: "numeric" })}
        </text>
      </g>
    </motion.svg>
  );
}
