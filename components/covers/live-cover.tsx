"use client";
import { useInView } from "motion/react";
import dynamic from "next/dynamic";
import React, { useRef } from "react";
import { useCoverTime } from "./cover-time";

type Cover = React.ComponentType<{ still?: number }>;

/** Each cover is its own download, fetched when it's about to be seen. */
const load: Record<string, () => Promise<Cover>> = {
  puntrr: () => import("./puntrr/puntrr-cover").then((m) => m.PuntrrCover),
  pantech: () => import("./pantech/pantech-cover").then((m) => m.PantechCover),
  "her-safe-space": () =>
    import("./her-safe-space/her-safe-space-cover").then((m) => m.HerSafeSpaceCover),
  orbits: () => import("./orbits/orbits-cover").then((m) => m.OrbitsCover),
  savecircle: () => import("./savecircle/savecircle-cover").then((m) => m.SaveCircleCover),
  anda: () => import("./anda/anda-cover").then((m) => m.AndaCover),
  ogabuzz: () => import("./ogabuzz/ogabuzz-cover").then((m) => m.OgaBuzzCover),
  afrocharts: () => import("./afrocharts/afrocharts-cover").then((m) => m.AfroChartsCover),
  playcope: () => import("./playcope/playcope-cover").then((m) => m.PlaycopeCover),
};

const covers: Record<string, Cover> = Object.fromEntries(
  Object.entries(load).map(([slug, get]) => [slug, dynamic(get, { ssr: false })]),
);

export const hasLiveCover = (slug: string) => slug in load;

/** Fetches a cover's code early, so it can start the moment it's wanted. */
export const preloadCover = (slug: string) => void load[slug]?.().catch(() => undefined);

/**
 * A project's moving cover, for the projects that have one. It fades in, so the
 * project's still picture belongs behind it.
 */
export function LiveCover({
  slug,
  still,
}: {
  slug: string;
  /** Freeze at this second of its loop instead of playing. */
  still?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { once: true, margin: "600px 0px" });
  // The film knows when it needs one, and hides it until then.
  const film = useCoverTime();
  const Cover = covers[slug];
  if (!Cover) return null;
  return (
    <div ref={ref} className="absolute inset-0">
      {near || film ? (
        <div className="fade-in absolute inset-0">
          <Cover still={still} />
        </div>
      ) : null}
    </div>
  );
}
