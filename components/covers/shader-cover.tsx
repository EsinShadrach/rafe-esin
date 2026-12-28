"use client";
import { useInView, useReducedMotion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import { type Painter, Shader, type Values } from "./shader";

export type Now = {
  /** Seconds into the loop. */
  t: number;
  /** Seconds since it first played, for things that never need to line up. */
  time: number;
  /**
   * The cursor in the shader's scene: y runs -1 to 1, up. `held` eases to 1
   * while it's over the card and back to 0 after.
   */
  cursor: { x: number; y: number; held: number };
  /** The card's shape, width over height. */
  aspect: number;
  root: HTMLElement;
};

/** What a cover is made of. Keep it outside the component: it must not change. */
export type Art = {
  /** One shader for the whole picture, or something that draws itself. */
  shader: string | ((canvas: HTMLCanvasElement) => Painter);
  /** How long the loop is, in seconds. */
  loop: number;
  /** The second that stands for the whole thing when nothing may move. */
  poster: number;
  /** What the shader needs to know now. May also move things in `root`. */
  frame: (now: Now) => Values;
  /** Pictures for the shader, drawn again whenever the size changes. */
  pictures?: (size: {
    width: number;
    height: number;
    font: string;
  }) => Record<string, TexImageSource>;
};

/**
 * A cover drawn by a shader. It loads when it's nearly on screen, runs only
 * while it's on screen, and is see-through until its first frame, so the
 * project's still picture belongs behind it.
 */
export function ShaderCover({
  art,
  still,
  className,
  children,
}: {
  art: Art;
  /** Freeze at this second of the loop instead of playing. */
  still?: number;
  className?: string;
  /** Laid over the picture. */
  children?: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shaderRef = useRef<Painter>();
  const timeRef = useRef(0);
  const [ready, setReady] = useState(false);

  const near = useInView(rootRef, { once: true, margin: "600px 0px" });
  const onScreen = useInView(rootRef, { amount: 0.2 });
  const reduceMotion = useReducedMotion();
  const freezeAt = still ?? (reduceMotion ? art.poster : undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!near || !canvas || shaderRef.current) return;
    let gone = false;
    const start = () => {
      if (gone) return;
      shaderRef.current =
        typeof art.shader === "string"
          ? new Shader(canvas, art.shader)
          : art.shader(canvas);
      setReady(shaderRef.current.works);
    };
    // Letters drawn to a picture need their font first.
    if (art.pictures) void document.fonts.ready.then(start);
    else start();
    return () => {
      gone = true;
    };
  }, [near, art]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const shader = shaderRef.current;
    if (!root || !canvas || !shader || !ready) return;
    if (!onScreen && freezeAt === undefined) return;

    const cursor = { x: 0, y: 0, held: 0 };
    const show = (t: number, time: number) => {
      const { width, height } = canvas;
      shader.draw(art.frame({ t, time, cursor, aspect: width / height, root }));
    };
    const resize = () => {
      if (shader.resize() && art.pictures) {
        const { width, height } = canvas;
        const font = getComputedStyle(root).fontFamily;
        const pictures = art.pictures({ width, height, font });
        for (const name in pictures) shader.picture?.(name, pictures[name]!);
      }
      if (canvas.clientWidth && freezeAt !== undefined) show(freezeAt, freezeAt);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (freezeAt !== undefined) return () => observer.disconnect();

    const area = root.closest<HTMLElement>("[data-cover-area]") ?? root;
    const target = { x: 0, y: 0, held: 0 };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = root.getBoundingClientRect();
      const aspect = rect.width / rect.height;
      const clamp = (n: number) => Math.max(-1, Math.min(1, n));
      target.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1) * aspect;
      target.y = -clamp(((event.clientY - rect.top) / rect.height) * 2 - 1);
      if (cursor.held < 0.01) {
        cursor.x = target.x;
        cursor.y = target.y;
      }
      target.held = 1;
    };
    const onLeave = () => {
      target.held = 0;
    };
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);

    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      // Clamped so coming back to the tab doesn't skip half the story.
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      timeRef.current += dt;
      const follow = 1 - Math.exp(-dt * 8);
      cursor.x += (target.x - cursor.x) * follow;
      cursor.y += (target.y - cursor.y) * follow;
      cursor.held += (target.held - cursor.held) * (1 - Math.exp(-dt * 5));
      if (canvas.clientWidth) {
        show(timeRef.current % art.loop, timeRef.current);
      }
      frame = requestAnimationFrame(step);
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [art, onScreen, freezeAt, ready]);

  return (
    <div
      ref={rootRef}
      aria-hidden
      data-ready={ready || undefined}
      className={cn("cover transition-opacity duration-500", className)}
      style={{ opacity: ready ? 1 : 0 }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {children}
    </div>
  );
}

/** 0 to 1 as `t` goes from `from` to `to`. */
export const ramp = (t: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (t - from) / (to - from)));

/** The same, starting and stopping gently. */
export const glide = (t: number, from: number, to: number) => {
  const x = ramp(t, from, to);
  return x * x * (3 - 2 * x);
};
