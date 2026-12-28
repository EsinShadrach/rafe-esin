"use client";
import { useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import {
  groups,
  groupTotals,
  monthName,
  months,
  monthTotals,
  total,
} from "./commits";
import { type Pen, penFor } from "./dots";
import {
  asNumber,
  AXIS,
  byMonth,
  byProduct,
  clusterAt,
  dotGroup,
  dotMonth,
  seeded,
  type Place,
  type View,
} from "./field";

const views: { view: View; label: string; hold: number }[] = [
  { view: "total", label: `${total.toLocaleString("en-US")} contributions`, hold: 5 },
  { view: "month", label: "By month", hold: 8 },
  { view: "product", label: "By product", hold: 8 },
];

const PAD = "px-[calc(var(--unit)*0.36)]";
/** The tooltip's. */
const WIDTH = "14.5rem";

/**
 * One dot per GitHub contribution. The dots spell out how many there are, fall into months,
 * then gather by product, until someone picks a view for themselves.
 */
export function CommitField() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field>();
  const [view, setView] = useState<View>("total");
  const [picked, setPicked] = useState(false);
  const [month, setMonth] = useState<number | null>(null);
  const [group, setGroup] = useState<number | null>(null);
  const [inside, setInside] = useState(false);
  const onScreen = useInView(root, { amount: 0.3 });
  const nearby = useInView(root);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const created = new Field(canvas.current!, !!reduceMotion);
    field.current = created;
    const resize = new ResizeObserver(() => created.resize());
    resize.observe(canvas.current!);
    return () => {
      resize.disconnect();
      created.stop();
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (nearby) field.current?.start();
    else field.current?.stop();
  }, [nearby, reduceMotion]);

  useEffect(() => {
    if (onScreen) field.current?.gather();
  }, [onScreen, reduceMotion]);

  useEffect(() => {
    field.current?.show(view);
  }, [view, reduceMotion]);

  useEffect(() => {
    field.current?.focus(month, group);
  }, [month, group, reduceMotion]);

  const go = useCallback((next: View) => {
    setMonth(null);
    setGroup(null);
    setView(next);
  }, []);

  useEffect(() => {
    if (picked || inside || !onScreen || reduceMotion) return;
    const index = views.findIndex((v) => v.view === view);
    const timer = setTimeout(
      () => go(views[(index + 1) % views.length]!.view),
      views[index]!.hold * 1000,
    );
    return () => clearTimeout(timer);
  }, [go, inside, onScreen, picked, reduceMotion, view]);

  const move = (event: React.PointerEvent) => {
    const rect = stage.current!.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (event.pointerType === "mouse") setInside(true);
    if (view === "total") field.current?.push(x, y);
    if (view === "month") {
      const at = Math.floor((x / rect.width) * months.length);
      setMonth(Math.max(0, Math.min(months.length - 1, at)));
    }
    if (view === "product") {
      const near = groups.findIndex((_, g) => {
        const at = clusterAt(g, rect.width, rect.height);
        return Math.hypot(at.x - x, at.y - y) < at.room * 1.12;
      });
      setGroup(near < 0 ? null : near);
    }
  };

  const leave = (event: React.PointerEvent) => {
    field.current?.push(null);
    // A finger lifting shouldn't take the numbers away with it.
    if (event.pointerType !== "mouse") return;
    setInside(false);
    setMonth(null);
    setGroup(null);
  };

  const step = (event: React.KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by) return;
    event.preventDefault();
    setPicked(true);
    if (view !== "month") setView("month");
    setGroup(null);
    setMonth((now) =>
      Math.max(0, Math.min(months.length - 1, (now ?? (by > 0 ? -1 : months.length)) + by)),
    );
  };

  return (
    <div ref={root} className="grid-b-dark bg-ink text-paper">
      <div
        role="group"
        aria-label="Arrange the contributions"
        className="grid grid-cols-2 md:grid-cols-4"
      >
        {views.map((option) => {
          const on = option.view === view;
          return (
            <button
              key={option.view}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setPicked(true);
                go(option.view);
              }}
              className={cn(
                "grid-b flex h-unit items-center text-[clamp(1rem,1.36vw,1.5rem)] font-medium tracking-[-0.015em] transition-colors duration-300 first:col-span-2 md:first:col-span-1",
                PAD,
                on ? "bg-paper text-ink" : "hover:bg-[#242424]",
              )}
            >
              {option.label}
            </button>
          );
        })}
        <div
          className={cn(
            "grid-b hidden h-unit items-center text-[clamp(0.875rem,1vw,1.125rem)] text-[#a3a29d] md:flex",
            PAD,
          )}
        >
          One dot each, since 2022
        </div>
      </div>

      <div
        ref={stage}
        tabIndex={0}
        role="group"
        aria-label={`${total} contributions, one dot each. Left and right arrows step through the months.`}
        onPointerMove={move}
        onPointerDown={move}
        onPointerLeave={leave}
        onKeyDown={step}
        className="grid-b relative h-[clamp(24rem,39vw,46rem)] touch-pan-y"
      >
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
        <Years shown={view === "month"} />
        <Names shown={view === "product"} />
        {view === "month" && month !== null ? <Tooltip month={month} /> : null}
      </div>

      <ul className="grid grid-cols-2 md:grid-cols-4">
        {groups.map((item, g) => (
          <li key={item.name}>
            <Link
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              onPointerEnter={() => setGroup(g)}
              onPointerLeave={() => setGroup(null)}
              onFocus={() => setGroup(g)}
              onBlur={() => setGroup(null)}
              className={cn(
                "grid-b flex h-full min-h-[calc(var(--unit)*1.35)] flex-col justify-center gap-1 py-4 transition-colors duration-300 hover:bg-[#242424]",
                PAD,
              )}
            >
              <span className="flex items-center gap-2 whitespace-nowrap text-[clamp(0.875rem,1.08vw,1.25rem)] tracking-[-0.01em] text-[#c9c8c3]">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ background: item.color }}
                />
                {item.name}
              </span>
              <span className="text-[clamp(1.375rem,2vw,2.25rem)] font-semibold leading-none tracking-[-0.03em]">
                {groupTotals[g]!.toLocaleString("en-US")}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* A table won't shrink to 1px by itself, so the box around it hides. */}
      <div className="sr-only">
        <table>
          <caption>GitHub contributions per month</caption>
          <thead>
            <tr>
              <th>Month</th>
              {groups.map((item) => (
                <th key={item.name}>{item.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {months.map((counts, m) => (
              <tr key={m}>
                <th>{monthName(m)}</th>
                {counts.map((count, g) => (
                  <td key={g}>{count}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** The years under the months, each starting at its January. */
function Years({ shown }: { shown: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 border-t border-[#333] text-[clamp(0.8125rem,1vw,1.0625rem)] text-[#a3a29d] transition-opacity duration-500",
        shown ? "opacity-100 delay-700" : "opacity-0",
      )}
      style={{ height: AXIS }}
    >
      {[
        { label: "2022", at: 0 },
        { label: "2023", at: 10 },
        { label: "2024", at: 22 },
        { label: "2025", at: 34 },
        { label: "2026", at: 46 },
      ].map((year) => (
        <span
          key={year.label}
          className="absolute inset-y-0 flex items-center border-l border-[#333] pl-2"
          style={{ left: `${(year.at / months.length) * 100}%` }}
        >
          {year.label}
        </span>
      ))}
    </div>
  );
}

/** On a phone the clusters sit two by two, away from their names below. */
function Names({ shown }: { shown: boolean }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2 text-center text-sm text-[#c9c8c3] transition-opacity duration-500 md:hidden",
        shown ? "opacity-100 delay-700" : "opacity-0",
      )}
    >
      {groups.map((item) => (
        <span key={item.name} className="self-end pb-3">
          {item.name}
        </span>
      ))}
    </div>
  );
}

/** Beside its month, on whichever side has room, so it never covers it. */
function Tooltip({ month }: { month: number }) {
  const edge = (at: number) => `${(at / months.length) * 100}%`;
  const left =
    month < months.length / 2
      ? `min(${edge(month + 1)} + 0.5rem, 100% - ${WIDTH})`
      : `max(${edge(month)} - 0.5rem - ${WIDTH}, 0%)`;
  return (
    <div
      className="pointer-events-none absolute top-[6%] z-10 border border-[#333] bg-ink p-4 transition-[left] duration-200 ease-out motion-reduce:transition-none"
      style={{ left, width: WIDTH }}
    >
      <p className="text-[clamp(1.25rem,1.6vw,1.75rem)] font-semibold leading-none tracking-[-0.03em]">
        {monthTotals[month]!.toLocaleString("en-US")}
      </p>
      <p className="mt-1.5 text-sm text-[#a3a29d]">
        contributions in {monthName(month)}
      </p>
      <ul className="mt-3 space-y-1 text-sm">
        {months[month]!.map((count, g) =>
          count ? (
            <li key={g} className="flex items-center gap-2.5">
              <span
                className="h-0.5 w-3 shrink-0"
                style={{ background: groups[g]!.color }}
              />
              <span className="font-semibold tabular-nums">{count}</span>
              <span className="text-[#a3a29d]">{groups[g]!.name}</span>
            </li>
          ) : null,
        )}
      </ul>
    </div>
  );
}

const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** How far around the cursor dots are pushed aside, and by how much. */
const REACH = 95;
const PUSH = 30;

/** Draws the dots and moves them between views. Runs only while on screen. */
class Field {
  private pen: Pen;
  private width = 0;
  private height = 0;
  private places?: Record<View, Place>;
  private view: View = "total";
  private x = new Float32Array(total);
  private y = new Float32Array(total);
  private fromX = new Float32Array(total);
  private fromY = new Float32Array(total);
  private pushX = new Float32Array(total);
  private pushY = new Float32Array(total);
  private alpha = new Float32Array(total).fill(1);
  private size = 0;
  /** Seconds since the last change of view. */
  private since = Infinity;
  /** Still the loose cloud they start as, until someone's there to see it. */
  private loose = true;
  private drifting = 1;
  private pointer: { x: number; y: number } | null = null;
  private month: number | null = null;
  private group: number | null = null;
  private frame = 0;
  private last = 0;
  /** What's drawn: where each dot is after any push, and how bright. */
  private shownX = new Float32Array(total);
  private shownY = new Float32Array(total);
  private shown = new Float32Array(total);

  constructor(
    private canvas: HTMLCanvasElement,
    private still: boolean,
  ) {
    this.pen = penFor(canvas);
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas;
    if (!clientWidth || !clientHeight) return;
    if (clientWidth === this.width && clientHeight === this.height) return;
    const first = !this.places;
    this.width = clientWidth;
    this.height = clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(clientWidth * ratio);
    this.canvas.height = Math.round(clientHeight * ratio);
    this.pen.resize(clientWidth, clientHeight, ratio);

    const family = getComputedStyle(this.canvas).fontFamily;
    this.places = {
      total: asNumber(this.width, this.height, family),
      month: byMonth(this.width, this.height),
      product: byProduct(this.width, this.height),
    };
    if (first && !this.still) {
      // They arrive as a loose cloud and pull together into the number.
      for (let i = 0; i < total; i++) {
        this.fromX[i] = seeded(i, 7) * this.width;
        this.fromY[i] = seeded(i, 8) * this.height;
      }
    }
    this.since = this.loose && !this.still ? 0 : Infinity;
    if (this.still) this.draw(1);

    // The number needs the real typeface, which can land after the page.
    document.fonts.load(`900 100px ${family}`).then(() => {
      if (!this.places) return;
      this.places.total = asNumber(this.width, this.height, family);
      if (this.still) this.draw(1);
    });
  }

  gather() {
    this.loose = false;
  }

  show(view: View) {
    if (view === this.view) return;
    // From wherever they are now, so changing your mind midway is smooth.
    this.fromX.set(this.x);
    this.fromY.set(this.y);
    this.view = view;
    this.loose = false;
    this.drifting = 0;
    this.since = 0;
    this.pointer = null;
    if (this.still) {
      this.since = Infinity;
      this.draw(1);
    }
  }

  focus(month: number | null, group: number | null) {
    this.month = month;
    this.group = group;
    if (this.still) this.draw(1);
  }

  push(x: number | null, y = 0) {
    this.pointer = x === null || this.still ? null : { x, y };
  }

  start() {
    if (this.frame || this.still) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      if (!this.loose) this.since += dt;
      this.draw(dt);
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private draw(dt: number) {
    const { places, pointer, since } = this;
    if (!places) return;
    const to = places[this.view];
    const settle = this.still ? 1 : 1 - Math.exp(-dt * 9);
    const fade = this.still ? 1 : 1 - Math.exp(-dt * 12);
    const now = this.last / 1000;
    this.size +=
      (to.size - this.size) *
      (this.since === Infinity || !this.size ? 1 : 1 - Math.exp(-dt * 3.5));

    // Each cluster turns slowly, every other one the opposite way.
    const turning =
      this.view === "product" && !this.still
        ? groups.map((_, g) => {
            const angle = now * 0.07 * (g % 2 ? -1 : 1);
            return {
              ...clusterAt(g, this.width, this.height),
              cos: Math.cos(angle),
              sin: Math.sin(angle),
            };
          })
        : null;

    // The cloud drifts while it waits, and stops as it pulls together.
    const drift = this.drifting;
    if (!this.loose) this.drifting *= Math.exp(-dt * 1.2);

    for (let i = 0; i < total; i++) {
      let x = to.x[i]!;
      let y = to.y[i]!;
      if (turning) {
        const at = turning[dotGroup[i]!]!;
        const dx = x - at.x;
        const dy = y - at.y;
        x = at.x + dx * at.cos - dy * at.sin;
        y = at.y + dx * at.sin + dy * at.cos;
      }
      if (since < 2.6) {
        const delay = (x / this.width) * 0.5 + seeded(i, 1) * 0.35;
        const t = (since - delay) / (1.05 + seeded(i, 2) * 0.55);
        const e = ease(Math.max(0, Math.min(1, t)));
        const dx = x - this.fromX[i]!;
        const dy = y - this.fromY[i]!;
        // Each swings out to one side on the way, so they swirl, not slide.
        const swing = Math.sin(Math.PI * e) * (seeded(i, 3) - 0.5) * 0.5;
        x = this.fromX[i]! + dx * e - dy * swing;
        y = this.fromY[i]! + dy * e + dx * swing;
        if (drift > 0.001) {
          x += Math.sin(now * 0.5 + seeded(i, 4) * 6.3) * 14 * drift * (1 - e);
          y += Math.cos(now * 0.4 + seeded(i, 5) * 6.3) * 14 * drift * (1 - e);
        }
      }
      this.x[i] = x;
      this.y[i] = y;

      let px = 0;
      let py = 0;
      if (pointer && this.view === "total") {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const away = Math.hypot(dx, dy) || 1;
        if (away < REACH) {
          const force = Math.pow(1 - away / REACH, 2) * PUSH * 2.4;
          px = (dx / away) * force;
          py = (dy / away) * force;
        }
      }
      this.pushX[i] += (px - this.pushX[i]!) * settle;
      this.pushY[i] += (py - this.pushY[i]!) * settle;

      const chosen =
        (this.month === null || dotMonth[i] === this.month) &&
        (this.group === null || dotGroup[i] === this.group);
      this.alpha[i] += ((chosen ? 1 : 0.2) - this.alpha[i]!) * fade;

      // A slow glint crosses the field, so it's never quite still.
      const glint = this.still
        ? 1
        : 0.8 +
          0.2 * Math.max(0, Math.sin(x * 0.006 + y * 0.004 - now * 1.3));
      this.shownX[i] = x + this.pushX[i]!;
      this.shownY[i] = y + this.pushY[i]!;
      this.shown[i] = this.alpha[i]! * glint;
    }
    this.pen.draw({
      x: this.shownX,
      y: this.shownY,
      alpha: this.shown,
      size: this.size * 0.8,
    });
  }
}
