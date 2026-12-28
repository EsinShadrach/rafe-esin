import Image from "next/image";
import React from "react";
import { ScrollDrift } from "~/components/ui/scroll-drift";
import type { Shot } from "~/lib/projects";

/** Resting height of each phone, in grid units. */
const DROPS = [0.9, 1.9, 0.6, 1.5];

/**
 * Four app screens, one per grid column, sliding past each other as you
 * scroll. The panel cuts them off at the bottom.
 */
export function Phones({ tint, shots }: { tint: string; shots: Shot[] }) {
  return (
    <div className="grid-b" style={{ background: tint }}>
      <div className="grid grid-cols-2 overflow-hidden md:aspect-[2/1] md:grid-cols-4">
        {shots.map((shot, index) => (
          <ScrollDrift key={shot.alt} drop={DROPS[index % 4]!} drift={0.55}>
            <div className="mx-auto w-[78%] py-6 md:py-0">
              <div className="rounded-[13%/6%] bg-ink p-[2.6%] shadow-[0_2.5rem_4rem_-1.5rem_rgba(0,0,0,0.45)]">
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  sizes="(min-width: 768px) 20vw, 40vw"
                  className="h-auto w-full rounded-[11%/5.1%]"
                />
              </div>
            </div>
          </ScrollDrift>
        ))}
      </div>
    </div>
  );
}
