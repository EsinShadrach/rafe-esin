import { link, Numbers } from "~/components/covers/shader";
import { groups, total } from "./commits";
import { dotGroup } from "./field";

/** Where every dot is now, how solid it is, and how wide they all are. */
export type Dots = {
  x: Float32Array;
  y: Float32Array;
  alpha: Float32Array;
  size: number;
};

/** Draws every dot at once on the graphics chip, or one by one without it. */
export interface Pen {
  resize(width: number, height: number, ratio: number): void;
  draw(dots: Dots): void;
}

export function penFor(canvas: HTMLCanvasElement): Pen {
  const gl = canvas.getContext("webgl2", { antialias: false });
  return gl ? new Chip(canvas, gl) : new Brush(canvas);
}

const VERTEX = `#version 300 es
  in float x, y, alpha, group;
  uniform vec2 room;
  uniform float width, ratio;
  uniform vec3 inks[${groups.length}];
  out vec4 ink;
  out float across;
  void main() {
    gl_Position = vec4(vec2(x, y) / room * vec2(2, -2) + vec2(-1, 1), 0, 1);
    across = width * ratio;
    // A pixel to spare, for the soft edge.
    gl_PointSize = across + 1.0;
    ink = vec4(inks[int(group)], 1) * alpha;
  }
`;

const FRAGMENT = `#version 300 es
  precision mediump float;
  in vec4 ink;
  in float across;
  out vec4 color;
  void main() {
    float edge = across * 0.5 - length(gl_PointCoord - 0.5) * (across + 1.0);
    color = ink * clamp(edge + 0.5, 0.0, 1.0);
  }
`;

class Chip implements Pen {
  private numbers!: Numbers;
  private moving: { name: "x" | "y" | "alpha"; buffer: WebGLBuffer }[] = [];
  private room = [1, 1, 1];

  constructor(
    private canvas: HTMLCanvasElement,
    private gl: WebGL2RenderingContext,
  ) {
    this.prepare();
    // A graphics chip can drop everything it holds, after sleep for one.
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => this.prepare());
  }

  private prepare() {
    const { gl } = this;
    const program = link(gl, VERTEX, FRAGMENT);
    if (!program) return;
    gl.useProgram(program);
    this.numbers = new Numbers(gl, program);
    gl.bindVertexArray(gl.createVertexArray());
    const input = (name: string, data: Float32Array | null) => {
      const buffer = gl.createBuffer()!;
      const at = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      else gl.bufferData(gl.ARRAY_BUFFER, total * 4, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 1, gl.FLOAT, false, 0, 0);
      return buffer;
    };
    input("group", Float32Array.from(dotGroup));
    this.moving = (["x", "y", "alpha"] as const).map((name) => ({
      name,
      buffer: input(name, null),
    }));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  resize(width: number, height: number, ratio: number) {
    this.room = [width, height, ratio];
  }

  draw(dots: Dots) {
    const { gl, canvas, room } = this;
    if (gl.isContextLost() || !this.numbers) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const { name, buffer } of this.moving) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dots[name]);
    }
    this.numbers.set({
      room: room.slice(0, 2),
      ratio: room[2]!,
      width: dots.size,
      "inks[3]": INKS,
    });
    gl.drawArrays(gl.POINTS, 0, total);
  }
}

const INKS = groups.flatMap(({ color }) =>
  [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16) / 255),
);

class Brush implements Pen {
  private ctx: CanvasRenderingContext2D;
  private sprites: HTMLCanvasElement[];

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.sprites = groups.map(({ color }) => {
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = 32;
      const ctx = sprite.getContext("2d")!;
      ctx.fillStyle = color;
      ctx.arc(16, 16, 15.5, 0, Math.PI * 2);
      ctx.fill();
      return sprite;
    });
  }

  resize(_width: number, _height: number, ratio: number) {
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  draw({ x, y, alpha, size }: Dots) {
    const { ctx, canvas, sprites } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < total; i++) {
      ctx.globalAlpha = alpha[i]!;
      const sprite = sprites[dotGroup[i]!]!;
      ctx.drawImage(sprite, x[i]! - size / 2, y[i]! - size / 2, size, size);
    }
  }
}
