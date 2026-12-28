import { Clapperboard } from "lucide-react";
import Image from "next/image";
import React from "react";
import { CoverStage } from "~/components/covers/cover-stage";
import { BoxLines } from "~/components/ui/box-lines";
import { CornerCells } from "~/components/ui/corner-cells";
import afrocharts from "~/public/projects/wall/afrocharts.webp";
import anda from "~/public/projects/wall/anda.webp";
import hssChat from "~/public/projects/wall/hss-chat.webp";
import hssHello from "~/public/projects/wall/hss-hello.webp";
import hssSos from "~/public/projects/wall/hss-sos.webp";
import ogabuzz from "~/public/projects/wall/ogabuzz.webp";
import puntrrHome from "~/public/projects/wall/puntrr-home.webp";
import puntrrMatch from "~/public/projects/wall/puntrr-match.webp";
import puntrrPot from "~/public/projects/wall/puntrr-pot.webp";
import puntrrSlip from "~/public/projects/wall/puntrr-slip.webp";
import saveCircle from "~/public/projects/wall/savecircle-circle.webp";
import saveHome from "~/public/projects/wall/savecircle-home.webp";
import saveUpdates from "~/public/projects/wall/savecircle-updates.webp";

const columns = [
  [puntrrMatch, hssHello, afrocharts],
  [saveHome, anda, puntrrHome],
  [hssSos, ogabuzz, saveCircle],
  [afrocharts, puntrrMatch, hssChat],
  [puntrrPot, saveUpdates, anda],
  [ogabuzz, hssSos, saveHome],
  [hssChat, puntrrSlip, afrocharts],
];

/**
 * Tilted wall of real app screens drifting past each other.
 *
 * TODO: stands in for the project video, which is on hold. The video replaces
 * the CoverStage; the frame and corner cells stay.
 */
export function ScreenWall() {
  return (
    <section
      aria-label="Screens from apps I've built"
      className="mt-[calc(var(--unit)*2)]"
    >
      <CornerCells icon={Clapperboard} className="ml-auto" />

      <div
        data-cover-area
        className="relative bg-paper/70 p-[calc(var(--unit)*0.36)]"
      >
        <BoxLines />
        <div className="relative aspect-[2/1] overflow-hidden rounded-lg bg-ink">
          <CoverStage>
            <div className="absolute left-1/2 top-1/2 [perspective:120cqw]">
              <div
                // Columns travel half their height, so the frame sits a quarter of
                // the way down: covered at both ends of the loop.
                className="flex origin-[50%_25%] gap-[1.6cqw] [transform-style:preserve-3d]"
                style={{
                  transform:
                    "translate(-50%, -25%) rotateX(calc(26deg - var(--py) * 4deg)) rotateY(calc(var(--px) * 5deg)) rotateZ(-18deg)",
                }}
              >
                {columns.map((screens, column) => (
                  <div
                    key={column}
                    className="wall-column flex h-max w-[17cqw] shrink-0 flex-col"
                    style={
                      {
                        "--speed": `${38 + ((column * 7) % 5) * 5}s`,
                      } as React.CSSProperties
                    }
                  >
                    {/* Twice over, so the -50% loop is seamless. Spacing is
                        padding, which keeps both halves the same height. */}
                    {[...screens, ...screens].map((screen, index) => (
                      <div key={index} className="pb-[1.6cqw]">
                        <Image
                          src={screen}
                          alt=""
                          sizes="17vw"
                          className="aspect-[9/19] h-auto w-full rounded-[1.8cqw] object-cover object-top"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </CoverStage>
        </div>
      </div>
    </section>
  );
}
