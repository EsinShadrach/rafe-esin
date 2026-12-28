import { voices, type voicesAt } from "./voices";

/*
 * Letters with a light behind them. Each question is drawn once to a texture.
 * Every frame, a small copy is smeared away from the light, which makes the
 * shafts, and then the full picture is put together with the sharp letters.
 */

const VERTEX = `
  attribute vec2 corner;
  varying vec2 uv;
  void main() {
    uv = vec2(corner.x, -corner.y) * 0.5 + 0.5;
    gl_Position = vec4(corner, 0.0, 1.0);
  }
`;

const HEAD = `
  precision highp float;
  varying vec2 uv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

// Red is what happened, green is what she asks.
const INK = `
  uniform sampler2D before, after;
  uniform float sweep, asked;
  float front() { return sweep * 1.6 - 0.2 - uv.x - 0.2 * uv.y; }
  vec2 ink() {
    vec2 last = texture2D(before, uv).rg;
    vec2 next = texture2D(after, uv).rg;
    return mix(last, next, smoothstep(-0.07, 0.07, front())) * asked;
  }
`;

const SMALL = `${HEAD}${INK}
  void main() {
    vec2 letters = ink();
    gl_FragColor = vec4(letters.r * 0.8 + letters.g * 1.2, 0.0, 0.0, 1.0);
  }
`;

const SHAFTS = `${HEAD}
  uniform sampler2D letters;
  uniform vec2 light;
  void main() {
    vec2 stride = (light - uv) * 0.94 / 56.0;
    vec2 at = uv + stride * hash(gl_FragCoord.xy);
    float sum = 0.0, weight = 1.0;
    for (int i = 0; i < 56; i++) {
      sum += texture2D(letters, vec2(at.x, 1.0 - at.y)).r * weight;
      at += stride;
      weight *= 0.972;
    }
    gl_FragColor = vec4(sum / 28.0, 0.0, 0.0, 1.0);
  }
`;

const PICTURE = `${HEAD}${INK}
  uniform sampler2D shafts;
  uniform vec2 light;
  uniform float aspect, time, surge, dawn;

  void main() {
    vec2 away = (uv - light) * vec2(aspect, 1.0);
    float far = length(away);
    float near = exp(-far * far / 0.11);
    float close = exp(-far * far / 0.45);
    vec2 letters = ink();
    float shaft = texture2D(shafts, vec2(uv.x, 1.0 - uv.y)).r;

    vec3 violet = vec3(0.42, 0.10, 0.86);
    vec3 rose = vec3(1.0, 0.42, 0.62);
    vec3 cream = vec3(1.0, 0.93, 0.84);

    // Night.
    vec3 night = mix(vec3(0.045, 0.012, 0.085), vec3(0.15, 0.035, 0.26), close);
    vec3 beam = mix(violet, rose, close);
    beam = mix(beam, cream, near * 0.55);
    night += beam * shaft * (0.95 + 1.9 * surge);
    vec3 said = mix(vec3(0.50, 0.27, 0.86), cream, smoothstep(0.0, 0.85, close));
    vec3 asked = mix(vec3(1.0, 0.56, 0.70), vec3(1.0, 0.97, 0.92), close);
    night = mix(night, said, letters.r);
    night = mix(night, asked, letters.g);

    // Letters burn brighter where one language takes over from another.
    float edge = front() / 0.085;
    float swap = exp(-edge * edge) * step(0.001, sweep) * step(sweep, 0.999);
    night += rose * swap * (0.10 + 0.8 * (letters.r + letters.g));

    // Morning: warm by the light, lilac in the far corners.
    vec3 morning = mix(vec3(1.0, 0.955, 0.90), vec3(1.0, 0.80, 0.72), smoothstep(0.05, 0.75, far));
    morning = mix(morning, vec3(0.86, 0.74, 1.0), smoothstep(0.45, 1.25, far));

    // It opens out from the light, brightest along its edge.
    float reach = dawn * 2.5 - 0.35;
    float lit = smoothstep(-0.35, 0.35, reach - far) * step(0.0001, dawn);
    float rim = exp(-pow((reach - far - 0.05) / 0.3, 2.0)) * smoothstep(0.0, 0.1, dawn) * smoothstep(1.0, 0.7, dawn);
    vec3 color = mix(night, morning, lit) + vec3(1.0, 0.72, 0.62) * rim * 0.38;

    color += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 110.0;
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** The shafts are soft: a quarter of the size can't be told apart. */
const SOFT = 4;

export class LitLetters {
  /** False without WebGL: the cover then stays on the answer. */
  readonly works: boolean;
  private gl: WebGLRenderingContext | null;
  private programs!: Record<"small" | "shafts" | "picture", Program>;
  private sized = false;
  private textures: WebGLTexture[] = [];
  private blank!: WebGLTexture;
  private soft!: { texture: WebGLTexture; frame: WebGLFramebuffer }[];

  constructor(
    private canvas: HTMLCanvasElement,
    /** What the letters are set in. Loaded before this is made. */
    private font: string,
  ) {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    this.gl = gl;
    this.works = !!gl;
    if (!gl) return;

    this.programs = {
      small: program(gl, SMALL),
      shafts: program(gl, SHAFTS),
      picture: program(gl, PICTURE),
    };
    // One triangle, big enough to cover the canvas.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.blank = texture(gl);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
    this.textures = voices.map(() => texture(gl));
    this.soft = [0, 1].map(() => ({
      texture: texture(gl),
      frame: gl.createFramebuffer()!,
    }));
  }

  resize() {
    const { gl, canvas } = this;
    if (!gl || !canvas.clientWidth || !canvas.clientHeight) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width === width && canvas.height === height) return;
    this.sized = true;
    canvas.width = width;
    canvas.height = height;

    const page = document.createElement("canvas");
    page.width = width;
    page.height = height;
    voices.forEach((voice, i) => {
      write(page, voice, this.font);
      gl.bindTexture(gl.TEXTURE_2D, this.textures[i]!);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, page);
    });
    for (const { texture, frame } of this.soft) {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, Math.ceil(width / SOFT), Math.ceil(height / SOFT),
        0, gl.RGBA, gl.UNSIGNED_BYTE, null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    }
  }

  /** `light` is where the light is in the picture, 0 to 1 each way. */
  draw(
    now: ReturnType<typeof voicesAt>,
    time: number,
    light: { x: number; y: number },
  ) {
    const { gl, canvas, soft, programs } = this;
    if (!gl || !this.sized) return;
    const values = {
      sweep: now.sweep,
      asked: now.asked,
      surge: now.surge,
      dawn: now.dawn,
      time,
      aspect: canvas.width / canvas.height,
      before: this.textures[now.voice - 1] ?? this.blank,
      after: this.textures[now.voice]!,
      letters: soft[0]!.texture,
      shafts: soft[1]!.texture,
      light: [light.x, light.y],
    };
    const paint = (to: WebGLFramebuffer | null, { program, inputs }: Program) => {
      const size = to ? SOFT : 1;
      gl.bindFramebuffer(gl.FRAMEBUFFER, to);
      gl.viewport(0, 0, Math.ceil(canvas.width / size), Math.ceil(canvas.height / size));
      gl.useProgram(program);
      let unit = 0;
      for (const [name, at] of inputs) {
        const value = values[name as keyof typeof values];
        if (typeof value === "number") gl.uniform1f(at, value);
        else if (Array.isArray(value)) gl.uniform2fv(at, value);
        else {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, value as WebGLTexture);
          gl.uniform1i(at, unit++);
        }
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    paint(soft[0]!.frame, programs.small);
    paint(soft[1]!.frame, programs.shafts);
    paint(null, programs.picture);
  }
}

/** Sets a question as large as it goes, breaking lines wherever that helps. */
function write(
  page: HTMLCanvasElement,
  { says, asks }: (typeof voices)[number],
  font: string,
) {
  const { width, height } = page;
  const context = page.getContext("2d")!;
  context.fillStyle = "#000";
  context.fillRect(0, 0, width, height);

  const edge = 0.065 * Math.min(width, height);
  const top = 0.155 * height;
  const room = { width: width - edge * 2, height: height * 0.7 };
  const LEADING = 1.07;

  const wrap = (sentence: string) => {
    const lines: string[] = [];
    // A French question mark stays with its word.
    for (const word of sentence.replace(" ?", "\u00a0?").split(" ")) {
      const longer = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
      if (lines.length && context.measureText(longer).width <= room.width) {
        lines[lines.length - 1] = longer;
      } else lines.push(word);
    }
    return lines;
  };

  for (let size = height * 0.26; size > 8; size *= 0.985) {
    context.font = `600 ${size}px ${font}`;
    if ("letterSpacing" in context) context.letterSpacing = `${-0.035 * size}px`;
    const said = wrap(says);
    const lines = [...said, ...wrap(asks)];
    const tall = lines.length * LEADING * size;
    if (tall > room.height) continue;
    if (lines.some((line) => context.measureText(line).width > room.width)) continue;

    const start = top + (room.height - tall) / 2;
    lines.forEach((line, i) => {
      context.fillStyle = i < said.length ? "#f00" : "#0f0";
      context.fillText(line, edge, start + (i * LEADING + 0.86) * size);
    });
    return;
  }
}

type Program = {
  program: WebGLProgram;
  inputs: [name: string, at: WebGLUniformLocation][];
};

function program(gl: WebGLRenderingContext, fragment: string): Program {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "corner");
  gl.linkProgram(program);
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  return {
    program,
    inputs: Array.from({ length: count }, (_, i) => {
      const { name } = gl.getActiveUniform(program, i)!;
      return [name, gl.getUniformLocation(program, name)!];
    }),
  };
}

function texture(gl: WebGLRenderingContext) {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const [name, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ] as const) {
    gl.texParameteri(gl.TEXTURE_2D, name, value);
  }
  return texture;
}
