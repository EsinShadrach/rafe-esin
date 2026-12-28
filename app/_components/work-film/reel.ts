import type { StaticImageData } from "next/image";
import { getProject, type Project } from "~/lib/projects";
import afrocharts from "~/public/projects/wall/afrocharts.webp";
import anda from "~/public/projects/wall/anda.webp";
import hssChat from "~/public/projects/wall/hss-chat.webp";
import hssHello from "~/public/projects/wall/hss-hello.webp";
import hssSos from "~/public/projects/wall/hss-sos.webp";
import ogabuzz from "~/public/projects/wall/ogabuzz.webp";
import orbits from "~/public/projects/wall/orbits.webp";
import pantech from "~/public/projects/wall/pantech.webp";
import playcope from "~/public/projects/wall/playcope.webp";
import puntrrHome from "~/public/projects/wall/puntrr-home.webp";
import puntrrMatch from "~/public/projects/wall/puntrr-match.webp";
import puntrrPot from "~/public/projects/wall/puntrr-pot.webp";
import puntrrSlip from "~/public/projects/wall/puntrr-slip.webp";
import saveCircle from "~/public/projects/wall/savecircle-circle.webp";
import saveHome from "~/public/projects/wall/savecircle-home.webp";
import saveUpdates from "~/public/projects/wall/savecircle-updates.webp";

/**
 * The wall, column by column. The film only ever dives into the middle three
 * columns; the rest are there so its edges never show.
 */
export const wall: StaticImageData[][] = [
  [hssChat, puntrrHome, saveUpdates],
  [puntrrPot, afrocharts, hssSos],
  [saveHome, hssChat, puntrrSlip],
  [puntrrMatch, pantech, ogabuzz],
  [hssHello, afrocharts, playcope],
  [anda, orbits, saveCircle],
  [hssSos, puntrrHome, saveUpdates],
  [ogabuzz, saveHome, puntrrMatch],
  [puntrrSlip, hssChat, anda],
];

export type Shot = {
  project: Project;
  fact: string;
  /** Its screen on the wall: which column, and how far down. */
  column: number;
  row: number;
  /** The second of the cover the dive opens on. */
  from: number;
  /** How long it fills the frame, in seconds. */
  play: number;
};

const shot = (slug: string, rest: Omit<Shot, "project">): Shot => ({
  project: getProject(slug)!,
  ...rest,
});

/** In the order they play. */
export const reel: Shot[] = [
  shot("puntrr", { fact: "Used by 180K+ people", column: 3, row: 0, from: 5.4, play: 3.2 }),
  shot("pantech", { fact: "Built and hosted in Africa", column: 3, row: 1, from: 4.5, play: 3.1 }),
  shot("her-safe-space", { fact: "Help in 7 languages", column: 4, row: 0, from: 7, play: 3.8 }),
  shot("anda", { fact: "Runs in under 500 MB", column: 5, row: 0, from: 1.8, play: 2.9 }),
  shot("afrocharts", { fact: "Store rating up 30%", column: 4, row: 1, from: 0, play: 2.5 }),
  shot("orbits", { fact: "A live URL in seconds", column: 5, row: 1, from: 3.3, play: 2.9 }),
  shot("ogabuzz", { fact: "Local news for Nigeria", column: 3, row: 2, from: 0.2, play: 2.8 }),
  shot("savecircle", { fact: "Friends take turns collecting", column: 5, row: 2, from: 8.3, play: 2.7 }),
  shot("playcope", { fact: "The company behind PuntrrAI", column: 4, row: 2, from: 2.7, play: 2.9 }),
];
