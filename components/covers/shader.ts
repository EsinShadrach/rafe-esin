export type Values = Record<string, number | readonly number[]>;

export const VERTEX = `#version 300 es
  in vec2 at;
  void main() { gl_Position = vec4(at, 0.0, 1.0); }
`;

/** What a cover needs from whatever draws it. */
export interface Painter {
  /** False without WebGL 2: whatever is behind the canvas then stays. */
  readonly works: boolean;
  /** Matches the canvas to the size it's shown at. True if that changed it. */
  resize(): boolean;
  draw(values: Values): void;
  picture?(name: string, source: TexImageSource): void;
}

/** Every cover's shader starts with this. */
export const SHARED = `#version 300 es
  precision highp float;
  /** The canvas, in pixels. */
  uniform vec2 size;
  out vec4 color;

  const float TAU = 6.28318530718;

  /** Pixels to the scene: y runs -1 to 1, x as far as the card is wide. */
  vec2 scene(vec2 pixel) { return (2.0 * pixel - size) / size.y; }

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  /** Under one shade of noise, so wide gradients don't band. */
  vec3 grain(vec3 c) { return c + (hash(gl_FragCoord.xy) - 0.5) / 160.0; }
`;

/** Compiles a program, or says what's wrong with it. */
export function link(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  const log = gl
    .getAttachedShaders(program)
    ?.map((shader) => gl.getShaderInfoLog(shader))
    .join("");
  if (!gl.isContextLost()) console.error("Cover shader:", log);
  return null;
}

/** Matches a canvas to the size it's shown at. True if that changed it. */
export function fit(canvas: HTMLCanvasElement) {
  if (!canvas.clientWidth || !canvas.clientHeight) return false;
  const ratio = Math.min(
    window.devicePixelRatio || 1,
    2,
    2400 / canvas.clientWidth,
  );
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width === width && canvas.height === height) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
}

/**
 * Sets a program's numbers. Lists go in as vectors, or as arrays when named
 * `name[3]`. The program must be the one in use.
 */
export class Numbers {
  private places = new Map<string, WebGLUniformLocation | null>();

  constructor(
    private gl: WebGL2RenderingContext,
    private program: WebGLProgram,
  ) {}

  set(values: Values) {
    const { gl, places } = this;
    for (const [key, value] of Object.entries(values)) {
      const [name, width] = key.split(/[[\]]/) as [string, string?];
      if (!places.has(name)) {
        places.set(name, gl.getUniformLocation(this.program, name));
      }
      const at = places.get(name)!;
      if (typeof value === "number") gl.uniform1f(at, value);
      else {
        const wide = width ? Number(width) : value.length;
        if (wide === 9) gl.uniformMatrix3fv(at, false, value);
        else if (wide === 4) gl.uniform4fv(at, value);
        else if (wide === 3) gl.uniform3fv(at, value);
        else if (wide === 2) gl.uniform2fv(at, value);
        else gl.uniform1fv(at, value);
      }
    }
  }
}

/** A picture drawn by one fragment shader. */
export class Shader implements Painter {
  readonly works: boolean;
  private gl: WebGL2RenderingContext | null;
  private program!: WebGLProgram;
  private numbers!: Numbers;
  private units = new Map<string, number>();

  constructor(
    private canvas: HTMLCanvasElement,
    art: string,
  ) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    this.gl = gl;
    this.works = !!gl;
    if (!gl) return;

    const program = link(gl, VERTEX, SHARED + art);
    if (!program) {
      this.works = false;
      return;
    }
    this.program = program;
    this.numbers = new Numbers(gl, program);
    gl.useProgram(this.program);

    // One triangle, big enough to cover the canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(this.program, "at");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  }

  resize() {
    return fit(this.canvas);
  }

  /** Hands the shader a picture. It repeats in both directions. */
  picture(name: string, source: TexImageSource) {
    const { gl, units } = this;
    if (!gl) return;
    if (!units.has(name)) {
      const unit = units.size;
      units.set(name, unit);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.uniform1i(gl.getUniformLocation(this.program, name), unit);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    }
    gl.activeTexture(gl.TEXTURE0 + units.get(name)!);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }

  draw(values: Values) {
    const { gl, canvas } = this;
    if (!gl) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    this.numbers.set({ ...values, size: [canvas.width, canvas.height] });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
