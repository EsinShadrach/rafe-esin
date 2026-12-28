"use client";
import { useInView, useReducedMotion } from "motion/react";
import localFont from "next/font/local";
import Image from "next/image";
import React, { useEffect, useRef } from "react";
import { CoverStage } from "~/components/covers/cover-stage";
import { cn } from "~/lib/utils";
import chelsea from "~/public/projects/puntrr/chelsea.webp";
import coventry from "~/public/projects/puntrr/coventry.webp";
import icon from "~/public/projects/puntrr/icon.webp";
import matchScreen from "~/public/projects/puntrr/match.webp";
import pick from "~/public/projects/puntrr/pick.webp";
import { LedWall } from "./led-wall";
import { useCoverTime, useLetGo } from "../cover-time";
import { goals, LOOP, matchAt, wallAt } from "./match";
import s from "./puntrr-cover.module.css";

// Puntrr's own typeface.
const grotesk = localFont({
  src: "../../../app/fonts/SpaceGrotesk.woff2",
  weight: "300 700",
  preload: false,
});

/** A moment worth freezing on: full time, the pick landed. */
const STILL = LOOP - 1.5;

/**
 * Puntrr's cover: a match from pick to result, told by the phone and by the
 * LED wall behind it. `match.ts` says what happens when, `led-wall.ts` draws
 * the wall, and this turns the current second into attributes the CSS
 * transitions between.
 */
export function PuntrrCover({
  still,
}: {
  /** Freeze at this second of the loop instead of playing. */
  still?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inView = useInView(rootRef, { amount: 0.25 });
  const reduceMotion = useReducedMotion();
  const film = useCoverTime();
  const timeRef = useRef(film?.from ?? 0);
  const onScreen = !!film || inView;
  const holdRef = useRef(false);
  holdRef.current = film?.hold ?? false;
  const wallRef = useRef<LedWall>();
  const freezeAt = still ?? (reduceMotion ? STILL : undefined);

  useLetGo(canvasRef);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || (!onScreen && freezeAt === undefined)) return;

    const family = getComputedStyle(root).fontFamily;
    // Kept, so scrolling away and back doesn't set the GPU up again.
    const wall = (wallRef.current ??= new LedWall(canvas, family));
    const all = (name: string) =>
      Array.from(root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`));
    const slots = {
      home: all("home"),
      away: all("away"),
      clock: all("clock"),
      scorer: all("scorer"),
      bar: all("bar"),
      pips: all("pip"),
    };
    const write = (elements: HTMLElement[], text: string, pop?: boolean) =>
      elements.forEach((element) => {
        if (element.textContent === text) return;
        element.textContent = text;
        if (pop) {
          element.animate(
            [
              { transform: "translateY(70%)", opacity: 0, filter: "blur(3px)" },
              { transform: "none", opacity: 1, filter: "none" },
            ],
            { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
          );
        }
      });

    let scored = -1;
    const show = (t: number) => {
      const now = matchAt(t);
      root.dataset.scene = now.scene;
      root.toggleAttribute("data-filled", now.filled);
      root.toggleAttribute("data-landed", now.landed);
      root.toggleAttribute("data-full-time", now.fullTime);
      write(slots.clock, now.clock);
      slots.bar.forEach((bar) => {
        bar.style.transform = `scaleX(${now.minute / 90})`;
      });

      if (now.scored === scored) return;
      const goal = now.scored > Math.max(scored, 0);
      scored = now.scored;
      write(slots.home, String(now.home), goal);
      write(slots.away, String(now.away), goal);
      root.dataset.losing =
        now.home === now.away ? "none" : now.home < now.away ? "home" : "away";
      const latest = goals[scored - 1];
      write(
        slots.scorer,
        latest ? `⚽ ${latest.player} ${latest.minute}′` : "No events yet",
        goal,
      );
      slots.pips.forEach((pip, i) =>
        pip.toggleAttribute("data-on", i < now.scored),
      );
    };

    const target = { x: 0, y: 0, on: false };
    let cursor: { x: number; y: number } | undefined;
    const draw = (t: number, clock: number, dt: number, snap = false) =>
      wall.draw({ ...wallAt(t), time: clock, dt, cursor, snap });

    const resize = new ResizeObserver(() => {
      wall.resize();
      if (freezeAt !== undefined) draw(freezeAt, freezeAt, 0, true);
    });
    resize.observe(canvas);

    if (freezeAt !== undefined) {
      show(freezeAt);
      // Canvas text doesn't wait for a font the way the page does.
      document.fonts
        .load(`700 20px ${family}`)
        .then(() => draw(freezeAt, freezeAt, 0, true));
      return () => resize.disconnect();
    }

    const area = root.closest<HTMLElement>("[data-cover-area]") ?? root;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = root.getBoundingClientRect();
      target.x = (event.clientX - rect.left) / rect.width;
      target.y = (event.clientY - rect.top) / rect.height;
      if (!target.on) cursor = { x: target.x, y: target.y };
      target.on = true;
    };
    const onLeave = () => {
      target.on = false;
      cursor = undefined;
    };
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);

    document.fonts.load(`700 20px ${family}`);
    let last = performance.now();
    let clock = timeRef.current;
    let drawn = false;
    let frame = requestAnimationFrame(function step(now) {
      frame = requestAnimationFrame(step);
      // Clamped so coming back to the tab doesn't skip half the match.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (holdRef.current && drawn) return;
      drawn = true;
      if (!holdRef.current) clock += dt;
      timeRef.current = clock;
      if (cursor) {
        const follow = 1 - Math.exp(-dt * 10);
        cursor.x += (target.x - cursor.x) * follow;
        cursor.y += (target.y - cursor.y) * follow;
      }
      show(clock % LOOP);
      draw(clock % LOOP, clock, dt);
    });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [onScreen, freezeAt]);

  return (
    <CoverStage className={cn(s.stage, grotesk.className)}>
      <div
        ref={rootRef}
        className={cn(s.root, freezeAt !== undefined && s.frozen)}
        data-ready
        data-scene="pre"
        data-losing="none"
      >
        <canvas ref={canvasRef} className={s.wall} />

        <div className={s.tilt}>
          <div className={s.phone}>
            <div className={s.screen}>
              <HomeScreen />
              <App />
              <StatusBar />
              <Island />
            </div>
          </div>
        </div>

        <div className={s.pickDrift}>
          <div className={s.pick}>
            <Image src={pick} alt="" sizes="36vw" />
            <span className={s.landed}>✓ Landed</span>
          </div>
        </div>
      </div>
    </CoverStage>
  );
}

/** The real match screen. What changes during the match sits on top. */
function App() {
  return (
    <div className={s.app}>
      <div className={s.appInner}>
        <Image src={matchScreen} alt="" sizes="36vw" />

        <div className={cn(s.headline, s.before)}>15:00</div>
        <div className={cn(s.pill, s.before)}>Not Started</div>

        <div className={cn(s.headline, s.after)}>
          <span className={s.dim}>1</span> <span className={s.dim}>-</span> 3
        </div>
        <div className={cn(s.pill, s.after)}>Match Finished</div>
        <div className={cn(s.scorers, s.after)}>
          <span>
            E. Mason-Clark <i>76’</i>
          </span>
          <b>⚽</b>
          <span>
            J. Pedro <i>7’, 56’, 62’</i>
          </span>
        </div>

        <div className={s.odds}>
          <i style={{ flexGrow: 21, background: "#c1734a" }} />
          <i style={{ flexGrow: 23, background: "#d6d7da" }} />
          <i style={{ flexGrow: 56, background: "#262a83" }} />
        </div>
      </div>
    </div>
  );
}

/** Behind the app: the Pick of the Day widget, as PickOfTheDayWidget.swift. */
function HomeScreen() {
  return (
    <div className={s.homeScreen}>
      <div className={s.widget}>
        <div className={s.band}>
          Pick of the Day
          <Glyph className={s.bandGlyph} style={{ opacity: 0.14 }} />
          <Glyph className={s.bandGlyph} style={{ opacity: 0.24 }} />
          <Glyph className={s.bandGlyph} />
        </div>
        <div className={s.widgetBody}>
          <div className={s.widgetTeams}>
            <Image src={coventry} alt="" sizes="60px" />
            <span>v</span>
            <Image src={chelsea} alt="" sizes="60px" />
            <em>
              <i />
              <b>Live</b>
              <b>Full Time</b>
            </em>
          </div>
          <div className={s.widgetCall}>
            <span>Coventry v Chelsea</span>
            <small>Double Chance</small>
            <strong>Draw Or Chelsea</strong>
            <p>
              79% <em>Medium Risk</em>
            </p>
          </div>
        </div>
      </div>
      <div className={s.appIcon}>
        <Image src={icon} alt="" sizes="80px" />
        PuntrrAi
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div className={s.status}>
      <span>3:04</span>
      <svg viewBox="0 0 66 12" fill="currentColor">
        <rect x="0" y="7.5" width="3" height="4.5" rx="1" />
        <rect x="4.7" y="5.2" width="3" height="6.8" rx="1" />
        <rect x="9.4" y="2.7" width="3" height="9.3" rx="1" />
        <rect x="14.1" y="0" width="3" height="12" rx="1" />
        <path d="M30 2.4c2.3 0 4.4.9 6 2.4l1.2-1.2A10.300 10.300 0 0 0 30 .7c-2.800 0-5.300 1.100-7.200 2.900L24 4.800a8.700 8.700 0 0 1 6-2.400Zm0 4c1.200 0 2.300.500 3.100 1.200l1.300-1.200A6.300 6.300 0 0 0 30 4.600c-1.700 0-3.200.700-4.400 1.800l1.300 1.200c.8-.7 1.900-1.200 3.100-1.200Zm0 3.200-1.700 1.300L30 12l1.700-1.100L30 9.600Z" />
        <rect
          x="41.5"
          y=".5"
          width="21"
          height="11"
          rx="3.5"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".4"
        />
        <rect x="43" y="2" width="18" height="8" rx="2.2" />
        <path d="M64 4v4c.8-.3 1.300-1.100 1.300-2S64.800 4.300 64 4Z" opacity=".45" />
      </svg>
    </div>
  );
}

/** Laid out in points from PuntrrMatchActivity.swift, compact and expanded. */
function Island() {
  return (
    <div className={s.island}>
      <div className={s.compact}>
        <Image src={coventry} alt="" sizes="40px" />
        <span data-slot="home" className={s.homeScore}>
          0
        </span>
        <span data-slot="away" className={s.awayScore}>
          0
        </span>
        <Image src={chelsea} alt="" sizes="40px" />
      </div>

      <div className={s.expanded}>
        <div className={s.sides}>
          <Image src={coventry} alt="" sizes="60px" />
          <span data-slot="home" className={s.homeScore}>
            0
          </span>
          <span data-slot="away" className={s.awayScore}>
            0
          </span>
          <Image src={chelsea} alt="" sizes="60px" />
        </div>

        <div className={s.meta}>
          <span>
            <Glyph /> COV v CHE
          </span>
          <em>
            <i />
            <b data-slot="clock">00:00</b>
          </em>
          <span>Premier League</span>
        </div>

        <div className={s.track}>
          <i data-slot="bar" />
          <u />
          {goals.map((goal) => (
            <s
              key={goal.minute}
              data-slot="pip"
              style={{ left: `${(goal.minute / 90) * 100}%` }}
            />
          ))}
        </div>

        <div className={s.foot}>
          <span data-slot="scorer">No events yet</span>
          <svg viewBox="0 0 26 26">
            <circle cx="13" cy="13" r="13" fill="#fff" fillOpacity=".08" />
            <path
              d="M13 8c-3.300 0-6 2-6 4.600 0 1.500.900 2.800 2.200 3.600-.1.700-.500 1.300-1 1.800-.2.200 0 .5.2.5 1.200-.1 2.200-.6 3-1.300.5.1 1 .1 1.600.1 3.300 0 6-2.100 6-4.700S16.300 8 13 8Z"
              fill="#f5f6f8"
            />
          </svg>
        </div>
      </div>
      <i className={s.lens} />
    </div>
  );
}

function Glyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 150 300" fill="currentColor" fillRule="evenodd" {...props}>
      <path d="M76.294 145.03C53.427 145.03 34.85 126.884 34.85 104.563c0-22.320 18.577-40.467 41.444-40.467s41.444 18.147 41.444 40.467c0 22.321-18.577 40.467-41.444 40.467ZM31.553 300H15.776C7.091 300 0 293.279 0 285.073V170.534h7.906c5.070 0 9.218-3.926 9.218-8.702 0-4.775-4.148-8.701-9.218-8.701H0V105.2c0-32.544 22.761-59.993 53.888-68.695-4.786-3.785-7.835-9.515-7.835-15.953C46.053 9.232 55.483 0 67.112 0 78.740 0 88.171 9.197 88.171 20.552c0 11.355-1.986 9.869-5.212 13.477C120.645 37.814 150 68.235 150 105.200c0 36.965-33.574 71.595-74.982 71.595-41.409 0-7.906-.318-11.700-.884-9.926 14.361-14.145 26.105-15.918 33.463v75.699c0 8.206-7.090 14.927-15.776 14.927h-.071Z" />
    </svg>
  );
}
