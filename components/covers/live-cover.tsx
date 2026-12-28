import React from "react";
import { AfroChartsCover } from "./afrocharts/afrocharts-cover";
import { AndaCover } from "./anda/anda-cover";
import { HerSafeSpaceCover } from "./her-safe-space/her-safe-space-cover";
import { OgaBuzzCover } from "./ogabuzz/ogabuzz-cover";
import { OrbitsCover } from "./orbits/orbits-cover";
import { PantechCover } from "./pantech/pantech-cover";
import { PlaycopeCover } from "./playcope/playcope-cover";
import { PuntrrCover } from "./puntrr/puntrr-cover";
import { SaveCircleCover } from "./savecircle/savecircle-cover";

const covers: Record<string, React.ComponentType<{ still?: number }>> = {
  puntrr: PuntrrCover,
  pantech: PantechCover,
  "her-safe-space": HerSafeSpaceCover,
  orbits: OrbitsCover,
  savecircle: SaveCircleCover,
  anda: AndaCover,
  ogabuzz: OgaBuzzCover,
  afrocharts: AfroChartsCover,
  playcope: PlaycopeCover,
};

export const hasLiveCover = (slug: string) => slug in covers;

/** A project's moving cover, for the projects that have one. */
export function LiveCover({
  slug,
  still,
}: {
  slug: string;
  /** Freeze at this second of its loop instead of playing. */
  still?: number;
}) {
  const Cover = covers[slug];
  return Cover ? <Cover still={still} /> : null;
}
