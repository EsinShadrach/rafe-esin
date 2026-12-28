import { glide } from "~/components/covers/shader-cover";
import { wall } from "./reel";

/* Everything on the wall is measured in hundredths of the frame's width (cqw). */
export const SCREEN = { width: 17, height: (17 * 19) / 9, gap: 1.6, round: 1.8 };
const ACROSS = SCREEN.width + SCREEN.gap;
const DOWN = SCREEN.height + SCREEN.gap;
/** One time through a column's screens, which is how far it drifts. */
const LAP = DOWN * wall[0]!.length;

/** The middle of the part of the wall that's always covered. */
const MIDDLE = { x: (ACROSS * wall.length - SCREEN.gap) / 2, y: LAP };

/** Where the camera is: what it's over, how close, and how tilted. */
export type Pose = { x: number; y: number; zoom: number; tilt: number };

/** The whole wall. A tall frame, on a phone, starts closer. */
const whole = (aspect: number): Pose => ({
  ...MIDDLE,
  zoom: aspect < 1.5 ? 1.7 : 1,
  tilt: 1,
});

/** Close enough that one screen is as tall as the frame. */
export const close = (aspect: number) => 100 / aspect / SCREEN.height;

/**
 * Where a screen is right now. `lap` is how far through its lap the column has
 * drifted. Each screen is on the wall three times, so `near` picks one, and
 * passing the last answer back in keeps to the same one.
 */
export function placeOf(
  { column, row }: { column: number; row: number },
  lap: number,
  near = MIDDLE.y,
) {
  const y = row * DOWN + SCREEN.height / 2 - lap * LAP;
  return {
    x: column * ACROSS + SCREEN.width / 2,
    y: y + Math.round((near - y) / LAP) * LAP,
  };
}

type Place = { x: number; y: number };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Slow, very fast, slow. */
const swing = (t: number) =>
  t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2;

/**
 * The camera, part of the way (`q`, 0 to 1) from one screen to another. No
 * screen means the whole wall. Between two screens it leans back on the way,
 * far enough to see the wall go past.
 */
export function flight(from: Place | null, to: Place | null, q: number, aspect: number): Pose {
  const wide = whole(aspect);
  const start = from ? { ...from, zoom: close(aspect), tilt: 0 } : wide;
  const end = to ? { ...to, zoom: close(aspect), tilt: 0 } : wide;
  const t = swing(q);
  const back = from && to ? Math.sin(Math.PI * glide(q, 0, 1)) ** 1.5 : 0;
  return {
    x: mix(start.x, end.x, t),
    y: mix(start.y, end.y, t),
    zoom: mix(mix(start.zoom, end.zoom, t), wide.zoom, back),
    tilt: mix(mix(start.tilt, end.tilt, t), 1, back),
  };
}

/** The wall as that camera sees it. `lean` is the cursor, -1 to 1 each way. */
export const view = (pose: Pose, lean: Place) =>
  `scale(${pose.zoom}) rotateX(${(26 - lean.y * 4) * pose.tilt}deg) rotateY(${
    lean.x * 5 * pose.tilt
  }deg) rotateZ(${-18 * pose.tilt}deg) translate(${-pose.x}cqw, ${-pose.y}cqw)`;
