import { GLYPHS } from "./vga-font";

export const COLS = 68;
export const ROWS = 20;
export const CELL_W = 9;
export const CELL_H = 16;

const COLOURS = {
  text: "#c8c8c8",
  dim: "#8a8a8a",
  green: "#55d08a",
  red: "#ff6b6b",
  blue: "#7aa2ff",
};
type Colour = keyof typeof COLOURS;
type Part = [text: string, colour?: Colour];
type Row = Part[];

const PROMPT: Part[] = [["ubuntu@web-1", "green"], [":"], ["~", "blue"], ["$ "]];
const ok = (text: string): Row => [["[  "], ["OK", "green"], [`  ] ${text}`]];

/** A server that won't mount its disk, and someone fixing it. */
const story: { at: number; row: Row; typed?: string }[] = [
  { at: 0.2, row: ok("Started OpenSSH server daemon.") },
  { at: 0.4, row: ok("Reached target Network is Online.") },
  { at: 1.0, row: [["["], ["FAILED", "red"], ["] Failed to mount /data."]] },
  { at: 1.0, row: [["See 'systemctl status data.mount' for details.", "dim"]] },
  { at: 1.4, row: [] },
  { at: 1.4, row: [["Ubuntu 24.04.1 LTS web-1 tty1"]] },
  { at: 1.4, row: [] },
  { at: 2.0, row: PROMPT, typed: "systemctl status data.mount" },
  { at: 4.2, row: [["x", "red"], [" data.mount - /data"]] },
  { at: 4.2, row: [["     Loaded: loaded (/etc/fstab; generated)"]] },
  { at: 4.2, row: [["     Active: "], ["failed", "red"], [" (Result: timeout)"]] },
  { at: 4.2, row: [["      Where: /data"]] },
  { at: 4.2, row: [["       What: /dev/vdb1"]] },
  { at: 5.2, row: PROMPT, typed: "sudo mount /data" },
  { at: 7.0, row: PROMPT, typed: "df -h /data" },
  { at: 8.4, row: [["Filesystem      Size  Used Avail Use% Mounted on", "dim"]] },
  { at: 8.4, row: [["/dev/vdb1        49G  2.1G   45G   5% /data"]] },
  { at: 9.2, row: PROMPT, typed: "" },
];

/** Seconds, with time to read the end. */
export const LOOP = 16;

/** The text on screen at a moment, as coloured parts, with a small margin. */
export function rowsAt(t: number): Row[] {
  const rows: Row[] = [[]];
  for (const line of story) {
    if (t < line.at) break;
    const typed = line.typed?.slice(0, Math.floor((t - line.at) * 16));
    rows.push([["  "], ...line.row, [typed ?? ""]]);
  }
  return rows;
}

/** Paints the text as the guest's screen would: dots, no letters. */
export function paint(ctx: CanvasRenderingContext2D, rows: Row[]) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, COLS * CELL_W, ROWS * CELL_H);
  rows.forEach((row, r) => {
    let c = 0;
    for (const [text, colour = "text"] of row) {
      ctx.fillStyle = COLOURS[colour];
      for (const char of text) {
        const glyph = GLYPHS[char];
        for (let y = 0; glyph && y < CELL_H; y++) {
          const bits = parseInt(glyph.slice(y * 3, y * 3 + 3), 16);
          for (let x = 0; x < CELL_W; x++) {
            if (bits & (1 << (CELL_W - 1 - x))) {
              ctx.fillRect(c * CELL_W + x, r * CELL_H + y, 1, 1);
            }
          }
        }
        c++;
      }
    }
  });
}

export type Cell = { char: string; colour: string; key: string };

const BLANK = "0".repeat(CELL_H * 3);
const LETTERS = new Map(Object.entries(GLYPHS).map(([c, key]) => [key, c]));

/**
 * And back again. Knows nothing but the pixels: each cell becomes a pattern of
 * dots, and the pattern is looked up in the font.
 */
export function read({ data, width }: ImageData): Cell[][] {
  const cells: Cell[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < COLS; c++) {
      let key = "";
      let colour = "";
      for (let y = 0; y < CELL_H; y++) {
        let bits = 0;
        for (let x = 0; x < CELL_W; x++) {
          const i = ((r * CELL_H + y) * width + c * CELL_W + x) * 4;
          const lit = data[i]! + data[i + 1]! + data[i + 2]! > 90;
          bits = (bits << 1) | (lit ? 1 : 0);
          if (lit && !colour) {
            colour = `rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`;
          }
        }
        key += bits.toString(16).padStart(3, "0");
      }
      const char = key === BLANK ? " " : LETTERS.get(key) ?? "□";
      row.push({ char, colour, key });
    }
    cells.push(row);
  }
  return cells;
}
