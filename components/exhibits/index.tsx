import React from "react";
import { ConsoleReader } from "./console-reader";
import { Heatmap } from "./heatmap";
import { SosPath } from "./sos-path";

const exhibits: Record<string, React.ComponentType> = {
  puntrr: Heatmap,
  pantech: ConsoleReader,
  "her-safe-space": SosPath,
};

/** The playable part of a case study, next to the problem it explains. */
export function Exhibit({ slug }: { slug: string }) {
  const Demo = exhibits[slug];
  return Demo ? <Demo /> : null;
}
