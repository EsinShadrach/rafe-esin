"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import {
  BLUR,
  countNeighbours,
  drawHeat,
  players,
  TOUCHES,
  touchesOf,
  type Touch,
} from "./heat";
import { usePlaying } from "./use-playing";

type View = "heat" | "raw";

/** Your cursor is the player: Puntrr's touch heatmap, running in the page. */
export function Heatmap() {
  const root = useRef<HTMLDivElement>(null);
  const pitch = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const touches = useRef<Touch[]>([]);
  const inside = useRef<Touch | null>(null);
  const [view, setView] = useState<View>("heat");
  const [who, setWho] = useState(0);
  const [mine, setMine] = useState(false);
  const [stats, setStats] = useState({ touches: 0, busiest: 0 });
  const [dots, setDots] = useState<Touch[]>([]);
  const playing = usePlaying(root);

  const draw = useCallback(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const counts = countNeighbours(touches.current);
    drawHeat(ctx, touches.current, counts);
    setDots([...touches.current]);
    setStats({
      touches: touches.current.length,
      busiest: Math.max(0, ...counts),
    });
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const resize = new ResizeObserver(() => {
      if (!element.clientWidth) return;
      element.width = element.clientWidth;
      element.height = element.clientHeight;
      element.style.filter = `blur(${element.clientHeight * BLUR}px)`;
      draw();
    });
    resize.observe(element);
    return () => resize.disconnect();
  }, [draw]);

  // Until someone takes over: a player's match fills in, rests, then the next.
  useEffect(() => {
    if (mine) return;
    const all = touchesOf(who);
    if (!playing) {
      // Still, but never empty.
      if (!touches.current.length) {
        touches.current = all;
        draw();
      }
      return;
    }
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      count += 1;
      touches.current = all.slice(0, count);
      draw();
      timer =
        count < all.length
          ? setTimeout(next, 70)
          : setTimeout(() => setWho((who + 1) % players.length), 3200);
    };
    timer = setTimeout(next, 200);
    return () => clearTimeout(timer);
  }, [draw, mine, playing, who]);

  const add = useCallback(
    (touch: Touch) => {
      touches.current = [...touches.current, touch].slice(-TOUCHES);
      draw();
    },
    [draw],
  );

  // Lingering keeps touching the ball, so a favourite spot heats up.
  useEffect(() => {
    if (!mine) return;
    const timer = setInterval(() => {
      const at = inside.current;
      if (!at) return;
      const jitter = () => (Math.random() - 0.5) * 7;
      add({ x: at.x + jitter() * 0.7, y: at.y + jitter() });
    }, 160);
    return () => clearInterval(timer);
  }, [add, mine]);

  const move = (event: React.PointerEvent) => {
    const rect = pitch.current!.getBoundingClientRect();
    const at = {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };
    if (at.x < 0 || at.x > 100 || at.y < 0 || at.y > 100) {
      inside.current = null;
      return;
    }
    if (!mine) {
      touches.current = [];
      setMine(true);
    }
    inside.current = at;
    const last = touches.current[touches.current.length - 1];
    if (!last || Math.hypot(last.x - at.x, last.y - at.y) > 6) add(at);
  };

  const cell =
    "grid-b flex min-h-[calc(var(--unit)*1.1)] flex-col justify-center px-[calc(var(--unit)*0.36)] py-4 text-left";

  return (
    <div
      ref={root}
      className="grid-b grid-b-dark grid bg-ink text-paper md:grid-cols-4"
    >
      <div
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={() => (inside.current = null)}
        className="relative cursor-crosshair touch-pan-y p-[4.5%] md:col-span-3 md:p-[2.4vw]"
      >
        <div
          ref={pitch}
          className="relative aspect-[105/68] overflow-hidden bg-[#101614]"
        >
          <canvas
            ref={canvas}
            aria-hidden
            className={cn(
              "absolute inset-0 h-full w-full transition-opacity duration-500",
              view === "raw" && "opacity-0",
            )}
          />
          <Pitch>
            <g
              className="transition-opacity duration-500"
              opacity={view === "raw" ? 1 : 0}
            >
              {dots.map((dot, i) => (
                <circle
                  key={i}
                  cx={dot.x * 1.05}
                  cy={dot.y * 0.68}
                  r={0.62}
                  fill="#fff"
                  stroke="none"
                />
              ))}
            </g>
          </Pitch>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-1">
        <div className={cn(cell, "col-span-2 md:col-span-1")}>
          <p className="text-sm text-[#a3a3a0]">
            {mine ? "Player" : "Sample player"}
          </p>
          <p key={mine ? "you" : who} className="fade-in type-title">
            {mine ? "You" : players[who]!.name}
          </p>
        </div>
        <div className={cell}>
          <p className="text-sm text-[#a3a3a0]">Touches</p>
          <p className="type-title tabular-nums">{stats.touches}</p>
        </div>
        <div className={cell}>
          <p className="text-sm text-[#a3a3a0]">On the hottest spot</p>
          <p className="type-title tabular-nums">{stats.busiest}</p>
        </div>
        {(
          [
            ["heat", "What the app draws"],
            ["raw", "What the feed sends"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => setView(value)}
            className={cn(
              cell,
              "font-medium transition-colors duration-300",
              view === value ? "bg-paper text-ink" : "hover:bg-[#262626]",
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A 105 by 68 metre pitch, to the laws of the game. */
function Pitch({ children }: { children: React.ReactNode }) {
  // Where the penalty arc (9.15 from the spot) leaves the box.
  const arc = Math.sqrt(9.15 ** 2 - 5.5 ** 2);
  return (
    <svg
      viewBox="0 0 105 68"
      fill="none"
      stroke="rgba(255,255,255,0.32)"
      strokeWidth={0.22}
      className="pointer-events-none absolute inset-0 h-full w-full"
      role="img"
      aria-label="A football pitch with a player's touches on it"
    >
      <rect x={0.11} y={0.11} width={104.78} height={67.78} />
      <path d="M52.5 0V68" />
      <circle cx={52.5} cy={34} r={9.15} />
      <circle cx={52.5} cy={34} r={0.4} fill="rgba(255,255,255,0.32)" />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(105 0) scale(-1 1)" : ""}>
          <rect x={0} y={34 - 20.16} width={16.5} height={40.32} />
          <rect x={0} y={34 - 9.16} width={5.5} height={18.32} />
          <circle cx={11} cy={34} r={0.4} fill="rgba(255,255,255,0.32)" />
          <path d={`M16.5 ${34 - arc}A9.15 9.15 0 0 1 16.5 ${34 + arc}`} />
        </g>
      ))}
      {children}
    </svg>
  );
}
