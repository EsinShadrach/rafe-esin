/**
 * A stadium LED wall: a grid of dots whose size is their brightness. Text is
 * drawn tiny, one pixel per dot, and read back. The brightness of every dot
 * goes to the GPU as a small texture, and a shader draws the dots, because
 * drawing 7,000 circles a frame on a 2D canvas is too slow.
 *
 * Positions are fractions of the wall (0-1). Sizes and speeds are in dots.
 */
export type WallText = {
  text: string;
  x: number;
  y: number;
  size: number;
  alpha: number;
  align?: CanvasTextAlign;
};

export type Burst = {
  /** Seconds since it went off. */
  age: number;
  x: number;
  y: number;
};

export type WallFrame = {
  /** Seconds, for the idle shimmer. */
  time: number;
  dt: number;
  texts: WallText[];
  burst?: Burst;
  cursor?: { x: number; y: number };
  /** Jump straight to the target instead of easing (for a still). */
  snap?: boolean;
};

const COLUMNS = 112;
const TAU = Math.PI * 2;

const VERTEX = `
  attribute vec2 corner;
  void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`;

const FRAGMENT = `
  precision highp float;
  uniform sampler2D levels;
  uniform vec2 grid;
  uniform float pitch;
  uniform float height;
  uniform float flash;
  void main() {
    vec2 at = vec2(gl_FragCoord.x, height - gl_FragCoord.y) / pitch;
    vec2 cell = floor(at);
    float lit = texture2D(levels, (cell + 0.5) / grid).r;
    float radius = 0.1 + lit * 0.34;
    float soft = 0.6 / pitch;
    float dot = 1.0 - smoothstep(radius - soft, radius + soft, distance(at, cell + 0.5));
    float alpha = dot * (0.14 + 0.86 * lit);
    // White, premultiplied. The flash washes over what the dots leave.
    gl_FragColor = vec4(alpha + flash * (1.0 - alpha));
  }
`;

export class LedWall {
  /** Null without WebGL. The cover still works, just without its wall. */
  private gl: WebGLRenderingContext | null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private tiny: CanvasRenderingContext2D;
  private rows = 0;
  private level = new Float32Array(0);
  private bytes = new Uint8Array(0);
  private markings = new Float32Array(0);

  constructor(
    private canvas: HTMLCanvasElement,
    private fontFamily: string,
  ) {
    this.gl = canvas.getContext("webgl", { antialias: false });
    this.tiny = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true })!;
    this.setUp();
    this.resize();
  }

  private setUp() {
    const { gl } = this;
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    for (const name of ["grid", "pitch", "height", "flash"]) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }

    // One triangle, big enough to cover the canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ] as const) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
  }

  resize() {
    const { gl, canvas } = this;
    if (!gl || !canvas.clientWidth || !canvas.clientHeight) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    // Setting a canvas's size clears it, so only when it changed.
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const pitch = width / COLUMNS;
    const rows = Math.ceil(height / pitch);
    gl.viewport(0, 0, width, height);
    gl.uniform1f(this.uniforms.pitch!, pitch);
    gl.uniform1f(this.uniforms.height!, height);
    gl.uniform2f(this.uniforms.grid!, COLUMNS, rows);

    if (rows === this.rows) return;
    this.rows = rows;
    this.tiny.canvas.width = COLUMNS;
    this.tiny.canvas.height = rows;
    this.level = new Float32Array(COLUMNS * rows);
    this.bytes = new Uint8Array(COLUMNS * rows);
    this.markings = this.drawMarkings();
  }

  /** The pitch, faintly, behind everything. */
  private drawMarkings() {
    const { tiny, rows } = this;
    const [cx, cy] = [COLUMNS / 2, rows / 2];
    tiny.clearRect(0, 0, COLUMNS, rows);
    tiny.lineWidth = 1.2;
    tiny.strokeStyle = "#fff";
    tiny.beginPath();
    tiny.moveTo(cx, 0);
    tiny.lineTo(cx, rows);
    tiny.moveTo(cx + 23, cy);
    tiny.arc(cx, cy, 23, 0, TAU);
    for (const side of [0, COLUMNS]) {
      const inward = side ? -1 : 1;
      tiny.rect(side, cy - 16, 15 * inward, 32);
      tiny.moveTo(side + 15 * inward, cy - 7);
      tiny.quadraticCurveTo(side + 21 * inward, cy, side + 15 * inward, cy + 7);
    }
    tiny.stroke();
    return this.read();
  }

  private read() {
    const { data } = this.tiny.getImageData(0, 0, COLUMNS, this.rows);
    const out = new Float32Array(COLUMNS * this.rows);
    for (let i = 0; i < out.length; i++) out[i] = data[i * 4 + 3]! / 255;
    return out;
  }

  draw({ time, dt, texts, burst, cursor, snap }: WallFrame) {
    const { gl, tiny, rows, level, bytes, markings } = this;
    if (!gl || !rows) return;

    tiny.clearRect(0, 0, COLUMNS, rows);
    tiny.fillStyle = "#fff";
    tiny.textBaseline = "middle";
    for (const t of texts) {
      if (t.alpha <= 0.01) continue;
      tiny.globalAlpha = Math.min(1, t.alpha);
      tiny.textAlign = t.align ?? "center";
      tiny.font = `700 ${t.size}px ${this.fontFamily}`;
      tiny.fillText(t.text, t.x * COLUMNS, t.y * rows);
    }
    tiny.globalAlpha = 1;
    const text = this.read();

    // Lights come on fast and fade slowly, like the real thing.
    const rise = snap ? 1 : 1 - Math.exp(-dt * 26);
    const fall = snap ? 1 : 1 - Math.exp(-dt * 9);
    const ring = burst ? burst.age * 92 : 0;
    const ringFade = burst ? Math.exp(-burst.age * 1.5) : 0;
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const i = row * COLUMNS + column;
        let target =
          0.13 +
          markings[i]! * 0.2 +
          Math.sin(column * 0.13 + row * 0.21 - time * 1.4) * 0.05 +
          text[i]!;

        if (burst && ringFade > 0.02) {
          const distance = Math.hypot(
            column - burst.x * COLUMNS,
            row - burst.y * rows,
          );
          const off = (distance - ring) / 5;
          target += Math.exp(-off * off) * ringFade;
        }
        if (cursor) {
          const distance = Math.hypot(
            column - cursor.x * COLUMNS,
            row - cursor.y * rows,
          );
          target += Math.max(0, 1 - distance / 13) ** 2 * 0.55;
        }

        target = Math.max(0, Math.min(1, target));
        const now = level[i]!;
        const next = now + (target - now) * (target > now ? rise : fall);
        level[i] = next;

        bytes[i] = next * 255;
      }
    }

    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.LUMINANCE,
      COLUMNS,
      rows,
      0,
      gl.LUMINANCE,
      gl.UNSIGNED_BYTE,
      bytes,
    );
    gl.uniform1f(
      this.uniforms.flash!,
      burst ? Math.exp(-burst.age * 7) * 0.3 : 0,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
