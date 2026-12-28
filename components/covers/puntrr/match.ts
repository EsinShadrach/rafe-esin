import type { Burst, WallText } from "./led-wall";

/**
 * The story the Puntrr cover tells, as a function of time. Coventry 1-3
 * Chelsea, with the real scorers and minutes: the app opens on the pick, goes
 * home, the match plays out in the Live Activity, and the pick lands.
 *
 * iOS hides an app's own Live Activity while that app is open. So the island
 * only comes alive once Puntrr has been sent home.
 */
export type Scene = "pre" | "home" | "live" | "won";

export const LOOP = 19.5;
const HOME_AT = 3;
const LIVE_AT = 4;
const FULL_TIME_AT = 12.7;
const WON_AT = 13.6;
export const LANDED_AT = 15;

export type Goal = {
  minute: number;
  side: "home" | "away";
  player: string;
  /** Seconds into the loop. */
  at: number;
};

export const goals: Goal[] = [
  { minute: 7, side: "away", player: "J. Pedro", at: 5.3 },
  { minute: 56, side: "away", player: "J. Pedro", at: 7.5 },
  { minute: 62, side: "away", player: "J. Pedro", at: 9.3 },
  { minute: 76, side: "home", player: "E. Mason-Clark", at: 11.1 },
];

/** [second, match minute]. Races between goals and lingers after each. */
const CLOCK: [number, number][] = [
  [4.4, 0],
  [5.3, 7],
  [6.4, 9],
  [7.5, 56],
  [8.6, 58],
  [9.3, 62],
  [10.4, 64],
  [11.1, 76],
  [12.1, 79],
  [FULL_TIME_AT, 90],
];

function minuteAt(t: number) {
  if (t <= CLOCK[0]![0]) return 0;
  for (let i = 1; i < CLOCK.length; i++) {
    const [t1, m1] = CLOCK[i]!;
    const [t0, m0] = CLOCK[i - 1]!;
    if (t <= t1) return m0 + ((t - t0) / (t1 - t0)) * (m1 - m0);
  }
  return 90;
}

export function matchAt(t: number) {
  const scene: Scene =
    t < HOME_AT ? "pre" : t < LIVE_AT ? "home" : t < WON_AT ? "live" : "won";
  const scored = goals.filter((goal) => t >= goal.at);
  const minute = minuteAt(t);
  const fullTime = t >= FULL_TIME_AT;

  return {
    scene,
    scored: scored.length,
    home: scored.filter((goal) => goal.side === "home").length,
    away: scored.filter((goal) => goal.side === "away").length,
    minute,
    clock: fullTime ? "FT" : `${pad(minute)}:${pad((minute % 1) * 60)}`,
    fullTime,
    /** Win probability fills in just after the screen appears. */
    filled: t > 0.35,
    landed: t >= LANDED_AT,
  };
}

const pad = (n: number) => String(Math.floor(n)).padStart(2, "0");

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));

const GOAL_FOR = 1.15;
const LANDED_FOR = 1.7;

/** What the LED wall shows at `t`. */
export function wallAt(t: number): { texts: WallText[]; burst?: Burst } {
  const { home, away } = matchAt(t);
  // The phone comes closer for the match, so the side columns narrow.
  const close = ease(t - HOME_AT) - ease(t - WON_AT);
  const left = 0.165 - close * 0.04;
  const y = 0.4 + close * 0.1;

  const goal = goals.findLast((g) => t >= g.at);
  const event =
    t >= LANDED_AT
      ? { at: LANDED_AT, word: "LANDED", lasts: LANDED_FOR, x: 0.74, y: 0.82 }
      : goal && { at: goal.at, word: "GOAL", lasts: GOAL_FOR, x: 0.5, y: 0.2 };
  const age = event ? t - event.at : Infinity;
  const shout = event
    ? clamp(age / 0.08) * clamp((event.lasts - age) / 0.25)
    : 0;

  const texts: WallText[] = [];
  const pre = ease((t - 0.3) / 0.5) * (1 - ease((t - HOME_AT) / 0.3));
  const score =
    ease((t - HOME_AT - 0.4) / 0.4) * (1 - ease((t - LOOP + 0.5) / 0.4));

  for (const [text, x] of [
    ["COV", 0.15],
    ["CHE", 0.85],
  ] as const) {
    texts.push({ text, x, y, size: 14, alpha: pre });
  }
  for (const [value, x] of [
    [home, left],
    [away, 1 - left],
  ] as const) {
    texts.push({
      text: String(value),
      x,
      y,
      size: 36 + (1 - close) * 6,
      alpha: score * (1 - shout),
    });
  }

  // Three ribbons of the word, running against each other.
  if (event && shout > 0) {
    const ribbon = `${event.word}  `.repeat(6);
    [0.17, 0.5, 0.83].forEach((row, index) => {
      const run = age * 0.55 + index * 0.13;
      texts.push({
        text: ribbon,
        x: index % 2 ? -1.6 + run : -0.05 - run,
        y: row,
        size: 19,
        alpha: shout,
        align: "left",
      });
    });
  }

  return {
    texts,
    burst: event && age < 3 ? { age, x: event.x, y: event.y } : undefined,
  };
}
