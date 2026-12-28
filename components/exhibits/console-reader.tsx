"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  CELL_H,
  CELL_W,
  COLS,
  LOOP,
  paint,
  read,
  ROWS,
  rowsAt,
  type Cell,
} from "./screen";
import { usePlaying } from "./use-playing";

/** One cell of the screen, in units of the screen's width. */
const W = 100 / COLS;
const H = (W * CELL_H) / CELL_W;

/**
 * Pantech's server screen: pixels to the left of the scan line, the text read
 * back out of them to the right. The cell being read is shown up close.
 */
export function ConsoleReader() {
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const cursor = useRef<{ x: number; y: number } | null>(null);
  const [cells, setCells] = useState<Cell[][]>([]);
  const [took, setTook] = useState(0);
  const [at, setAt] = useState({ row: 3, col: 3 });
  const playing = usePlaying(root);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
    const element = screen.current;
    if (!ctx || !element) return;

    let shown = "";
    let latest: Cell[][] = [];
    const show = (t: number) => {
      const rows = rowsAt(t);
      const now = JSON.stringify(rows);
      if (now === shown) return;
      shown = now;
      paint(ctx, rows);
      const frame = ctx.getImageData(0, 0, COLS * CELL_W, ROWS * CELL_H);
      const start = performance.now();
      latest = read(frame);
      setCells(latest);
      setTook(performance.now() - start);
    };

    if (!playing) {
      // Still: the finished screen, half read.
      if (time.current === 0) {
        show(LOOP);
        element.style.setProperty("--scan", "50%");
      }
      return;
    }

    let scan = 0.5;
    let last = performance.now();
    let sweep = time.current;
    let frame = requestAnimationFrame(function step(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time.current += dt;
      show(time.current % LOOP);

      if (!cursor.current) sweep += dt;
      const target = cursor.current?.x ?? 0.35 - Math.cos(sweep * 0.55) * 0.29;
      scan += (target - scan) * (1 - Math.exp(-dt * 12));
      element.style.setProperty("--scan", `${scan * 100}%`);

      const col = Math.min(COLS - 1, Math.max(0, Math.floor(scan * COLS)));
      let row = Math.floor((cursor.current?.y ?? 0) * ROWS);
      if (!cursor.current) {
        // By itself it only stops on letters, a different line every so often.
        const lettered = latest.flatMap((cells, r) =>
          cells[col]?.key.match(/[^0]/) ? r : [],
        );
        row = lettered[Math.floor(sweep / 1.8) % lettered.length] ?? -1;
      }
      if (row >= 0) {
        setAt((old) =>
          old.row === row && old.col === col ? old : { row, col },
        );
      }
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const move = (event: React.PointerEvent) => {
    const rect = screen.current!.getBoundingClientRect();
    const clamp = (n: number) => Math.min(0.9999, Math.max(0, n));
    cursor.current = {
      x: clamp((event.clientX - rect.left) / rect.width),
      y: clamp((event.clientY - rect.top) / rect.height),
    };
  };

  const cell = cells[at.row]?.[at.col];

  return (
    <div
      ref={root}
      className="grid-b grid-b-dark grid bg-black text-paper md:grid-cols-4"
    >
      <div
        onPointerMove={move}
        onPointerLeave={() => (cursor.current = null)}
        className="touch-pan-y self-center md:col-span-3"
      >
        <div
          ref={screen}
          className="relative cursor-ew-resize overflow-hidden [container-type:inline-size]"
          style={{ aspectRatio: `${COLS * CELL_W} / ${ROWS * CELL_H}` }}
        >
          <canvas
            ref={canvas}
            aria-hidden
            width={COLS * CELL_W}
            height={ROWS * CELL_H}
            className="absolute inset-0 h-full w-full opacity-80 [image-rendering:pixelated]"
          />

          {/* Real text: it can be selected, copied and read aloud. */}
          <div
            className="absolute inset-0 bg-[#0d1016] [clip-path:inset(0_0_0_var(--scan))]"
            style={{
              fontFamily: "ui-monospace, Menlo, Consolas, monospace",
              fontSize: `${W * 1.52}cqw`,
              lineHeight: `${H}cqw`,
              letterSpacing: `calc(${W}cqw - 1ch)`,
            }}
          >
            {cells.map((row, r) => (
              <div key={r} className="whitespace-pre" style={{ height: `${H}cqw` }}>
                {parts(row).map((part, i) => (
                  <span key={i} style={{ color: part.colour }}>
                    {part.text}
                  </span>
                ))}
              </div>
            ))}
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-[var(--scan)] w-0.5 -translate-x-1/2 bg-[#4c7dff] shadow-[0_0_3cqw_0.4cqw_#2b5cff]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute border-2 border-[#4c7dff]"
            style={{
              width: `${W}cqw`,
              height: `${H}cqw`,
              left: `${at.col * W}cqw`,
              top: `${at.row * H}cqw`,
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-1 md:grid-rows-[1fr_auto]">
        <div className="grid-b flex items-center justify-center gap-[calc(var(--unit)*0.36)] p-[calc(var(--unit)*0.36)]">
          <Dots pattern={cell?.key} colour={cell?.colour} />
          <span
            aria-hidden
            className="w-[1ch] font-mono text-[clamp(2.5rem,5.6vw,6.5rem)] leading-none"
            style={{ color: cell?.colour }}
          >
            {cell?.char}
          </span>
        </div>
        <dl className="grid-b flex flex-col justify-center gap-1 px-[calc(var(--unit)*0.36)] py-5 text-[clamp(0.875rem,1vw,1.125rem)] tabular-nums text-[#a3a3a0]">
          <div className="flex justify-between gap-4">
            <dt>Cells read</dt>
            <dd className="text-paper">{(COLS * ROWS).toLocaleString("en")}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>On your machine</dt>
            <dd className="text-paper">{took.toFixed(1)} ms</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

/** Neighbouring cells of one colour, joined. */
function parts(row: Cell[]) {
  const joined: { text: string; colour: string }[] = [];
  for (const { char, colour } of row) {
    const last = joined[joined.length - 1];
    if (last && (last.colour === colour || !colour)) last.text += char;
    else joined.push({ text: char, colour });
  }
  return joined;
}

/** A cell up close, dot by dot. */
function Dots({ pattern, colour }: { pattern?: string; colour?: string }) {
  let lit = "";
  let unlit = "";
  for (let y = 0; y < CELL_H; y++) {
    const bits = parseInt(pattern?.slice(y * 3, y * 3 + 3) || "0", 16);
    for (let x = 0; x < CELL_W; x++) {
      const dot = `M${x + 0.08} ${y + 0.08}h.84v.84h-.84z`;
      if (bits & (1 << (CELL_W - 1 - x))) lit += dot;
      else unlit += dot;
    }
  }
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${CELL_W} ${CELL_H}`}
      className="h-auto w-[44%] max-w-[9rem]"
    >
      <path d={unlit} fill="#1f1f1f" />
      <path d={lit} fill={colour || "#c8c8c8"} />
    </svg>
  );
}
