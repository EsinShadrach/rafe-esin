import { groups, months, monthTotals, total } from "./commits";

export type View = "total" | "month" | "product";
export type Place = { x: Float32Array; y: Float32Array; size: number };

/** Every contribution in order: which month and which product it belongs to. */
export const dotMonth = new Uint8Array(total);
export const dotGroup = new Uint8Array(total);
{
  let i = 0;
  months.forEach((month, m) =>
    month.forEach((count, g) => {
      for (let n = 0; n < count; n++, i++) {
        dotMonth[i] = m;
        dotGroup[i] = g;
      }
    }),
  );
}

/** The same "random" number for a dot every time, 0 to 1. */
export function seeded(i: number, salt: number) {
  const n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

const make = (size: number): Place => ({
  x: new Float32Array(total),
  y: new Float32Array(total),
  size,
});

/** Room under the months for the years. */
export const AXIS = 34;

/** Columns of dots, one per month, at the biggest size that fits. */
export function byMonth(width: number, height: number): Place {
  const column = width / months.length;
  const tallest = Math.max(...monthTotals);
  const room = height * 0.9 - AXIS;
  let pitch = 9;
  let across = 1;
  for (; pitch > 1; pitch -= 0.05) {
    across = Math.floor((column - Math.max(2, pitch * 0.8)) / pitch);
    if (across >= 1 && Math.ceil(tallest / across) * pitch <= room) break;
  }
  const place = make(pitch);
  const inset = (column - across * pitch) / 2;
  const filled = new Uint16Array(months.length);
  for (let i = 0; i < total; i++) {
    const m = dotMonth[i]!;
    const n = filled[m]!++;
    place.x[i] = m * column + inset + ((n % across) + 0.5) * pitch;
    place.y[i] = height - AXIS - (Math.floor(n / across) + 0.7) * pitch;
  }
  return place;
}

/** Where each product's cluster sits: in the middle of its own column. */
export function clusterAt(g: number, width: number, height: number) {
  const across = width < 640 ? 2 : groups.length;
  const down = groups.length / across;
  return {
    x: (((g % across) + 0.5) * width) / across,
    y: ((Math.floor(g / across) + (down > 1 ? 0.44 : 0.5)) * height) / down,
    room: Math.min((width / across) * 0.43, (height / down) * 0.36),
  };
}

/** One seed head per product, oldest in the middle. */
export function byProduct(width: number, height: number): Place {
  const biggest = Math.max(...groups.map((_, g) => countOf(g)));
  const step = clusterAt(0, width, height).room / Math.sqrt(biggest);
  const place = make(step * 1.72);
  const filled = new Uint16Array(groups.length);
  for (let i = 0; i < total; i++) {
    const g = dotGroup[i]!;
    const n = filled[g]!++;
    const at = clusterAt(g, width, height);
    const radius = step * Math.sqrt(n + 0.5);
    const angle = n * 2.399963;
    place.x[i] = at.x + Math.cos(angle) * radius;
    place.y[i] = at.y + Math.sin(angle) * radius;
  }
  return place;
}

const countOf = (g: number) => months.reduce((n, m) => n + m[g]!, 0);

/**
 * The number itself, set in the page's own typeface. Dots fill it from left to
 * right, oldest first.
 */
export function asNumber(width: number, height: number, family: string): Place {
  const text = total.toLocaleString("en-US");
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `900 100px ${family}`;
  const size = Math.min(
    (100 * width * 0.86) / ctx.measureText(text).width,
    height * 0.92,
  );
  ctx.font = `900 ${size}px ${family}`;
  ctx.textAlign = "center";
  const box = ctx.measureText("3");
  ctx.fillText(
    text,
    width / 2,
    height / 2 +
      (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2,
  );
  const ink = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

  const fill = (pitch: number) => {
    const points: [number, number][] = [];
    const rise = pitch * 0.866;
    for (let row = 0; row * rise < canvas.height; row++) {
      for (let x = (row % 2) * pitch * 0.5; x < canvas.width; x += pitch) {
        const y = row * rise;
        if (ink[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3]! > 127)
          points.push([x, y]);
      }
    }
    return points;
  };

  // The widest spacing that still has a spot for every dot.
  let low = 0.6;
  let high = 14;
  for (let n = 0; n < 14; n++) {
    const middle = (low + high) / 2;
    if (fill(middle).length >= total) low = middle;
    else high = middle;
  }
  let points = fill(low);
  // A few spots too many: leave out some, spread across the number.
  const spare = points.length - total;
  if (spare > 0) {
    const every = points.length / spare;
    const skip = new Set(
      Array.from({ length: spare }, (_, n) => Math.floor((n + 0.5) * every)),
    );
    points = points.filter((_, n) => !skip.has(n));
  }
  points.sort((a, b) => a[0] - b[0]);

  const place = make(low);
  for (let i = 0; i < total; i++) {
    const point = points[i] ?? [width / 2, height / 2];
    place.x[i] = point[0];
    place.y[i] = point[1];
  }
  return place;
}
