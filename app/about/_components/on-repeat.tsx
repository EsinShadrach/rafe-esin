import { Disc3 } from "lucide-react";
import React from "react";
import { CornerCells } from "~/components/ui/corner-cells";
import { getOnRepeat } from "~/lib/on-repeat";
import { RecordPlayer } from "./record-player";

/** The songs I keep going back to, on a record player. */
export async function OnRepeat({ className }: { className?: string }) {
  const songs = await getOnRepeat();
  if (!songs.length) return null;
  return (
    <section aria-label="What I have on repeat" className={className}>
      <div className="flex">
        <CornerCells icon={Disc3} />
        <h3 className="type-label grid-b flex h-unit w-col items-center bg-paper px-[calc(var(--unit)*0.36)]">
          On repeat
        </h3>
      </div>
      <RecordPlayer songs={songs} />
    </section>
  );
}
