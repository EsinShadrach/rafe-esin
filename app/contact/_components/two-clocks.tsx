"use client";
import React, { useEffect, useState } from "react";
import { cn } from "~/lib/utils";

/** Nigeria is an hour ahead of UTC all year. */
const MINE = 60;

const PAD = "px-[calc(var(--unit)*0.36)]";

/** My time beside yours, and how far apart that puts us. */
export function TwoClocks() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const apart = now ? (-now.getTimezoneOffset() - MINE) / 60 : 0;
  const hours = Math.abs(apart);
  const time = (options?: Intl.DateTimeFormatOptions) =>
    now?.toLocaleTimeString("en-US", options) ?? "--:--:--";

  return (
    <div>
      <div className="grid grid-cols-2">
        <Clock
          name="Me, in Nigeria"
          time={time({ timeZone: "Africa/Lagos" })}
          minutes={now ? minutesOf(now, MINE) : 0}
        />
        <Clock
          name="You, right now"
          time={time()}
          minutes={now ? minutesOf(now, -now.getTimezoneOffset()) : 0}
        />
      </div>
      <div className="grid-b flex min-h-[calc(var(--unit)*2.75)] flex-col items-center justify-center bg-ink px-4 text-center text-paper">
        <p className="type-label">
          {hours ? "Compared to me, you're" : "We're in the"}
        </p>
        <p
          className={cn(
            "type-display mt-3 transition-opacity duration-500",
            now ? "opacity-100" : "opacity-0",
          )}
        >
          {hours
            ? `${hours} hour${hours === 1 ? "" : "s"} ${apart < 0 ? "behind" : "ahead"}`
            : "Same time zone"}
        </p>
      </div>
      <div className="grid grid-cols-2 text-[clamp(1rem,1.16vw,1.375rem)]">
        <p className={cn("grid-b flex h-unit items-center bg-paper", PAD)}>
          Looking for
        </p>
        <p className={cn("grid-b flex h-unit items-center bg-paper font-semibold", PAD)}>
          A full-time role
        </p>
      </div>
    </div>
  );
}

const minutesOf = (now: Date, offset: number) =>
  (((now.getTime() / 60000 + offset) % 720) + 720) % 720;

function Clock({ name, time, minutes }: { name: string; time: string; minutes: number }) {
  return (
    <div
      className={cn(
        "grid-b flex min-h-[calc(var(--unit)*1.5)] items-center gap-4 bg-paper py-4",
        PAD,
      )}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        aria-hidden
        className="hidden w-[calc(var(--unit)*0.62)] shrink-0 sm:block"
      >
        <circle cx="20" cy="20" r="18" />
        <path d="M20 20v-8.5" strokeWidth={2.4} transform={`rotate(${minutes / 2} 20 20)`} />
        <path d="M20 20V7.5" transform={`rotate(${Math.floor(minutes % 60) * 6} 20 20)`} />
        <circle cx="20" cy="20" r="1.5" fill="currentColor" stroke="none" />
      </svg>
      <p>
        <span className="block text-[clamp(0.875rem,1vw,1.125rem)] text-[#5c5b57]">{name}</span>
        <span className="block whitespace-nowrap text-[clamp(1.125rem,1.63vw,1.875rem)] font-semibold tabular-nums tracking-[-0.025em]">
          {time}
        </span>
      </p>
    </div>
  );
}
