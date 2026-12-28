/**
 * Puntrr's heatmap maths, ported from the app's PitchHeatmap (Dart).
 * Touches sit on a 0-100 grid in both directions.
 */
export type Touch = { x: number; y: number };

/** About what the feed sends for one player. */
export const TOUCHES = 50;

/** Touches closer than this count as the same spot. */
const NEIGHBOUR_RADIUS = 7;
/** One touch, as a share of the pitch's height. */
const BLOB = 0.062;
/** The blur that melts the marks together, as a share of the pitch's height. */
export const BLUR = BLOB * 0.45;
const OPACITY = 0.75;

const RAMP = [
  [0, 229, 255],
  [118, 255, 3],
  [255, 234, 0],
  [255, 61, 0],
] as const;

function colourAt(t: number) {
  const scaled = Math.min(1, Math.max(0, t)) * (RAMP.length - 1);
  const i = Math.min(Math.floor(scaled), RAMP.length - 2);
  const mix = (c: 0 | 1 | 2) =>
    Math.round(RAMP[i]![c] + (RAMP[i + 1]![c] - RAMP[i]![c]) * (scaled - i));
  return `${mix(0)}, ${mix(1)}, ${mix(2)}`;
}

/** How many touches, itself included, sit on each touch's spot. */
export const countNeighbours = (touches: Touch[]) =>
  touches.map(
    (a) =>
      touches.filter((b) => Math.hypot(a.x - b.x, a.y - b.y) <= NEIGHBOUR_RADIUS)
        .length,
  );

/** Draws hard-edged marks. The canvas is blurred once, in CSS. */
export function drawHeat(
  ctx: CanvasRenderingContext2D,
  touches: Touch[],
  counts: number[],
) {
  const { width, height } = ctx.canvas;
  const most = Math.max(1, ...counts);
  ctx.clearRect(0, 0, width, height);
  touches.forEach((touch, i) => {
    const heat = counts[i]! / most;
    ctx.fillStyle = `rgba(${colourAt(heat)}, ${(0.22 + 0.5 * heat) * OPACITY})`;
    ctx.beginPath();
    ctx.arc(
      (touch.x / 100) * width,
      (touch.y / 100) * height,
      BLOB * height * (0.85 + 0.3 * heat),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  });
}

/** Made-up players, as the places they like to be: x, y, spread, touches. */
export const players = [
  {
    name: "Left winger",
    spots: [
      [82, 14, 6, 17],
      [68, 18, 9, 12],
      [88, 34, 6, 9],
      [48, 22, 13, 8],
      [30, 24, 10, 4],
    ],
  },
  {
    name: "Holding midfielder",
    spots: [
      [44, 50, 7, 18],
      [38, 36, 9, 10],
      [38, 66, 9, 10],
      [58, 50, 11, 8],
      [22, 50, 7, 4],
    ],
  },
  {
    name: "Striker",
    spots: [
      [89, 48, 5, 16],
      [80, 58, 7, 11],
      [78, 38, 8, 9],
      [62, 50, 10, 9],
      [50, 50, 3, 5],
    ],
  },
] as const;

/** The same player always gets the same match. */
export function touchesOf(player: number): Touch[] {
  let seed = 7919 * (player + 1);
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const all: Touch[] = [];
  for (const [x, y, spread, count] of players[player]!.spots) {
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const away = spread * Math.sqrt(-Math.log(1 - random() * 0.95));
      all.push({
        x: Math.min(97, Math.max(3, x + Math.cos(angle) * away * 0.75)),
        y: Math.min(96, Math.max(4, y + Math.sin(angle) * away)),
      });
    }
  }
  // Shuffled, so the map fills in the way a match does.
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all;
}
