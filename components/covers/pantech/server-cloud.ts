import {
  fit,
  link,
  Numbers,
  type Painter,
  SHARED,
  type Values,
  VERTEX,
} from "../shader";

/** Most servers and bays there can be at once. */
export const SERVERS = 7;
const BAYS = 40;
/** Numbers per bay: middle, half width, pull, its two corners, which it is. */
export const PER_BAY = 8;

/** Points round each corner, and steps over the soft front edge. */
const ROUND = 10;
const EDGE = 5;
const SHADOW = 1536;

/** Shared by both passes: where things are, and the light. */
const SPACE = `
  const float LENS = 5.0;
  /** Half a server's height and depth, and how soft its edges are. */
  const float TALL = 0.0995, DEEP = 0.3, SOFT = 0.02;
  uniform vec2 view, frame;

  /** Turns what the camera sees into the servers' own space. */
  mat3 turned() {
    float cy = cos(view.x), sy = sin(view.x), cp = cos(view.y), sp = sin(view.y);
    return mat3(cy, 0, -sy, 0, 1, 0, sy, 0, cy) * mat3(1, 0, 0, 0, cp, -sp, 0, sp, cp);
  }

  vec3 sunAt(mat3 facing) { return facing * normalize(vec3(0.36, 0.72, 0.86)); }

  /** A point as the light sees it, 0 to 1 each way. */
  vec3 lit(vec3 p, vec3 sun) {
    vec3 across = normalize(cross(vec3(0, 1, 0), sun)), up = cross(sun, across);
    p -= vec3(0.14, 0.05, 0.1);
    return vec3(dot(p, across) / 2.3, dot(p, up) / 1.25, -dot(p, sun) / 1.7) * 0.5 + 0.5;
  }
`;

/** Shapes one bay out of a template: any width, any corners, soft edges. */
const BAY = (shadow: boolean) => `#version 300 es
  precision highp float;
  ${SPACE}
  /** Which corner, which way out from it, and how far over the front edge. */
  in vec2 corner, way;
  in vec2 over;
  /** 0 the middle of the front, 1 its edge, 2 the back. */
  in float part;
  in vec4 box, info;
  uniform vec2 size;
  out vec3 at, normal;
  /** Which server, which of its bays, and how far that's pulled out. */
  flat out vec3 which;

  void main() {
    float bend = corner.x < 0.0 ? info.x : info.y;
    vec2 q = corner * (vec2(box.z, TALL) - bend) + way * (bend - SOFT + SOFT * over.x);
    float front = DEEP + box.w;
    at = part < 0.5 ? vec3(box.xy, front)
      : part < 1.5 ? vec3(box.xy + q, front - SOFT + SOFT * over.y)
      : vec3(box.xy + q, box.w - DEEP);
    normal = part < 0.5 ? vec3(0, 0, 1) : vec3(way * over.x, over.y);
    which = vec3(info.zw, box.w);
    mat3 facing = turned();
    ${
      shadow
        ? "gl_Position = vec4(lit(at, sunAt(facing)) * 2.0 - 1.0, 1.0);"
        : `vec3 seen = at * facing;
    gl_Position = vec4(
      (seen.x - frame.y * (1.0 - seen.z / LENS)) * LENS / frame.x * size.y / size.x,
      seen.y * LENS / frame.x,
      // Nearest and furthest anything can be: 4 and 6 from the camera.
      (LENS - seen.z) * 5.0 - 24.0,
      LENS - seen.z
    );`
    }
  }
`;

const PILL = `
  float pill(vec2 p, vec2 b) {
    vec2 q = abs(p) - b + b.y;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - b.y;
  }
`;

/** The wall: black, with the arcs of Pantech's mark burning blue in it. */
const WALL = `${SHARED}${SPACE}
  uniform float time, night;

  void main() {
    vec2 seen = scene(gl_FragCoord.xy), p = seen * frame.x + vec2(frame.y, 0.0);
    vec2 q = p - vec2(0.14, 0.0);
    float far = length(q), px = 2.0 * frame.x / size.y;
    float round_ = atan(q.y, q.x);
    // Light from behind the cloud, then rings with a hot inside edge.
    vec3 c = vec3(0.0, 0.004, 0.014) + vec3(0.035, 0.13, 0.62) * exp(-far * far * 1.1) * (0.75 + 0.25 * night);
    vec3 rings = vec3(0.0);
    for (int k = 0; k < 3; k++) {
      float n = float(k), way = k == 1 ? -1.0 : 1.0, x = far - 0.98 - n * 0.42;
      float turn = round_ + time * (0.16 - n * 0.085) * way + n * 1.9;
      float reach = smoothstep(0.16, 0.62, 0.5 + 0.5 * cos(turn));
      // At night, a spark runs round each ring.
      float lap = fract(way * round_ / TAU - time * 0.24 + n * 0.37);
      float spark = pow(lap, 9.0) * smoothstep(1.0, 0.92, lap) * night;
      float edge = smoothstep(-px, px, x), out_ = max(x, 0.0);
      float hot = edge * exp(-out_ * 34.0), halo = edge * exp(-out_ * 8.5) * 0.8 + exp(-abs(x) * 5.0) * 0.16;
      rings += (vec3(0.62, 0.78, 1.0) * hot * 0.9 + vec3(0.075, 0.27, 1.0) * halo) * (reach * (0.8 + 0.2 * night) + spark * 1.7) * (1.0 - n * 0.24);
    }
    // Quieter behind the words in the bottom corner.
    rings *= 1.0 - 0.72 * smoothstep(-0.60, -0.80, seen.y) * smoothstep(0.30, -0.10, seen.x);
    color = vec4(grain(c + rings), 1.0);
  }
`;

const SERVER = `${SHARED}
  precision highp sampler2DShadow;
  ${SPACE}${PILL}
  uniform float time, pods, night, pitch;
  uniform vec4 servers[${SERVERS}];
  uniform float lights[${SERVERS}];
  uniform sampler2DShadow shadows;
  in vec3 at, normal;
  flat in vec3 which;

  /** How far a point is from the servers, taking each as one solid piece. */
  float room(vec3 p) {
    float d = 9.0;
    for (int r = 0; r < ${SERVERS}; r++) {
      d = min(d, pill(p.xy - servers[r].xy, vec2(servers[r].z, TALL)));
    }
    d = max(d, abs(p.z) - DEEP);
    return d < 0.0 ? d * mix(0.7, 0.3, pods) : d;
  }

  /** The front of a bay: its lights, slots and drives. */
  void paint(vec4 s, float i, float row, float state, inout vec3 c, inout vec3 glow, float px) {
    float wide = s.z / s.w;
    vec2 q = at.xy - vec2(s.x - s.z + wide * (2.0 * i + 1.0), s.y);
    float seed = hash(vec2(i + 3.0, row + 7.0));
    vec3 live = mix(vec3(0.118, 0.337, 1.0), vec3(0.45, 0.70, 1.0), night), warm = vec3(1.0, 0.66, 0.10);
    vec3 lamp = state < 1.0 ? mix(vec3(0.42, 0.46, 0.56), warm, state) : mix(warm, live, state - 1.0);
    vec3 hole = mix(vec3(0.055, 0.065, 0.11), vec3(0.0, 0.004, 0.02), night);
    float lit = 9.0;
    if (i < 0.5) {
      // A power button, with its light inside.
      vec2 to = q + vec2(wide - TALL - 0.01, 0.0);
      c = mix(c, hole, smoothstep(px, -px, abs(length(to) - 0.046) - 0.0075));
      lit = length(to) - 0.021;
    } else if (i > s.w - 1.5) {
      vec2 to = q - vec2(wide - TALL - 0.035, 0.0);
      to.x -= clamp(round(to.x / 0.056), -1.0, 1.0) * 0.056;
      lit = length(to) - 0.0165;
    } else if (seed < 0.4) {
      // Vents.
      float n = floor((wide - 0.045) / 0.036);
      vec2 to = vec2(q.x - clamp(round(q.x / 0.036), -n, n) * 0.036, q.y);
      to.y -= clamp(to.y, -0.04, 0.04);
      c = mix(c, hole, smoothstep(px, -px, length(to) - 0.0085));
    } else {
      // Two drives, each with a light that flickers as it works.
      vec2 to = vec2(q.x, abs(q.y) - 0.031);
      c = mix(c, hole, smoothstep(px, -px, pill(to, vec2(wide - 0.045, 0.0195))));
      lit = length(to - vec2(wide - 0.0665, 0.0)) - 0.0088;
      float busy = step(0.35, hash(vec2(floor(time * 7.0 + seed * 9.0), i + row * 5.0 + step(0.0, q.y) * 3.0)));
      lamp *= mix(0.45, 1.0, busy);
    }
    float on = smoothstep(px, -px, lit);
    c = mix(c, lamp, on);
    glow += lamp * clamp(state, 0.0, 1.0) * exp(-max(lit, 0.0) * 26.0) * (0.10 + night * 0.55) * (1.0 - on);
    glow += lamp * on * night * 0.6;
  }

  void main() {
    mat3 facing = turned();
    vec3 n = normalize(normal), sun = sunAt(facing);
    vec3 ray = normalize(at - facing * vec3(0, 0, LENS));
    float px = 2.0 * frame.x / size.y;
    int row = int(which.x + 0.5);

    // Sixteen looks at the light's own picture, turned a little differently
    // for each pixel, for a soft edge without bands.
    float toward = max(dot(n, sun), 0.0), shade = 0.0;
    if (toward > 0.0) {
      vec3 from = lit(at + n * 0.012 + sun * 0.004, sun);
      float spin = TAU * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      for (int k = 0; k < 16; k++) {
        float turn = float(k) * 2.39996 + spin;
        vec2 off = vec2(cos(turn), sin(turn)) * sqrt((float(k) + 0.5) / 16.0) * 0.026;
        shade += texture(shadows, from + vec3(off * vec2(0.5 / 2.3, 0.5 / 1.25), 0.0));
      }
      shade /= 16.0;
    }
    // A front is in the open wherever its bay has been pushed to.
    vec3 here = at - vec3(0, 0, which.z * max(n.z, 0.0));
    float open = clamp(0.35 + room(here + n * 0.05) * 6.5 + room(here + n * 0.14) * 2.2, 0.0, 1.0);

    vec3 body = vec3(1.0), glow = vec3(0.0);
    if (n.z > 0.85) paint(servers[row], which.y, which.x, lights[row], body, glow, px);

    // White, picking up the blue behind it where the light doesn't reach.
    float rim = pow(1.0 - max(-dot(n, ray), 0.0), 3.0);
    vec3 bounce = mix(vec3(0.13, 0.27, 0.88), vec3(0.86, 0.90, 1.0), 0.5 + 0.5 * n.y);
    bounce = mix(bounce, vec3(0.94, 0.955, 1.0), max(n.z, 0.0) * 0.8);
    vec3 day = body * (mix(vec3(0.02, 0.10, 0.52), bounce, open) * 0.60 + vec3(1.0, 0.985, 0.95) * toward * shade * 0.60);
    day += pow(max(dot(n, normalize(sun - ray)), 0.0), 60.0) * shade * 0.35 + vec3(0.08, 0.26, 0.95) * rim * 0.5;

    vec3 dark = body * (vec3(0.02, 0.04, 0.13) * (0.35 + 0.65 * open) + vec3(0.03, 0.06, 0.18) * toward * shade);
    dark += vec3(0.10, 0.30, 1.0) * rim * 0.9;

    // Traffic, running along the gaps between servers.
    float line = abs(abs(at.y - servers[row].y) - TALL - 0.008);
    float above = floor((at.y - servers[0].y) / pitch + 1.0);
    float way = mod(above, 2.0) < 0.5 ? 1.0 : -1.0;
    float run = fract(at.x * 0.42 * way - time * 0.62 + above * 0.37);
    float packet = pow(run, 7.0) * smoothstep(1.0, 0.95, run);
    glow += packet * (vec3(0.16, 0.42, 1.0) * exp(-line * 24.0) * 1.3 + vec3(0.72, 0.86, 1.0) * exp(-line * 130.0) * 1.8) * night;

    color = vec4(grain(mix(day, dark, night) + glow), 1.0);
  }
`;

const NOTHING = `#version 300 es
  precision highp float;
  void main() {}
`;

/**
 * Draws the servers as solid geometry: once from the light, to know what's in
 * shadow, then the wall, then every bay in front of it.
 */
export class ServerCloud implements Painter {
  readonly works: boolean = false;
  private gl: WebGL2RenderingContext | null;
  private passes!: Record<
    "shadow" | "wall" | "servers",
    { program: WebGLProgram; numbers: Numbers }
  >;
  private wallShape!: WebGLVertexArrayObject;
  private bayShape!: WebGLVertexArrayObject;
  private bays!: WebGLBuffer;
  private light!: WebGLFramebuffer;
  private points = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
    this.gl = gl;
    if (!gl) return;

    const names = ["corner", "way", "over", "part", "box", "info"];
    const pass = (vertex: string, fragment: string) => {
      const program = link(gl, vertex, fragment);
      return program && { program, numbers: new Numbers(gl, program) };
    };
    const shadow = pass(BAY(true), NOTHING);
    const wall = pass(VERTEX, WALL);
    const servers = pass(BAY(false), SERVER);
    if (!shadow || !wall || !servers) return;
    this.passes = { shadow, wall, servers };

    this.wallShape = gl.createVertexArray()!;
    gl.bindVertexArray(this.wallShape);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(wall.program, "at");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

    // The two programs must agree on where each input goes.
    for (const { program } of [shadow, servers]) {
      names.forEach((name, i) => gl.bindAttribLocation(program, i, name));
      gl.linkProgram(program);
    }
    this.bayShape = gl.createVertexArray()!;
    gl.bindVertexArray(this.bayShape);
    const { vertices, indices } = template();
    this.points = indices.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    [2, 2, 2, 1].forEach((wide, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, wide, gl.FLOAT, false, 28, i * 8);
    });
    this.bays = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bays);
    gl.bufferData(gl.ARRAY_BUFFER, BAYS * PER_BAY * 4, gl.DYNAMIC_DRAW);
    [4, 5].forEach((i, n) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, PER_BAY * 4, n * 16);
      gl.vertexAttribDivisor(i, 1);
    });

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
    ] as const) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
    this.light = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.light);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.TEXTURE_2D,
      gl.getParameter(gl.TEXTURE_BINDING_2D) as WebGLTexture,
      0,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.works = true;
  }

  resize() {
    return fit(this.canvas);
  }

  /** `bays` is every bay's numbers in a row; the rest go to the shaders. */
  draw({ bays, ...values }: Values) {
    const { gl, canvas, passes } = this;
    if (!gl || !this.works) return;
    const list = bays as readonly number[];
    const all = { ...values, size: [canvas.width, canvas.height] };
    const servers = () =>
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        this.points,
        gl.UNSIGNED_SHORT,
        0,
        list.length / PER_BAY,
      );

    gl.bindVertexArray(this.bayShape);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bays);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(list));

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.light);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(passes.shadow.program);
    passes.shadow.numbers.set(all);
    servers();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(this.wallShape);
    gl.useProgram(passes.wall.program);
    passes.wall.numbers.set(all);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(this.bayShape);
    gl.useProgram(passes.servers.program);
    passes.servers.numbers.set(all);
    servers();
  }
}

/** One bay's points: the middle of its front, rings over the edge, the back. */
function template() {
  const around: number[][] = [];
  [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([x, y], quarter) => {
    for (let k = 0; k <= ROUND; k++) {
      const angle = ((quarter + k / ROUND) * Math.PI) / 2;
      around.push([x!, y!, Math.cos(angle), Math.sin(angle)]);
    }
  });
  const vertices = [0, 0, 0, 0, 0, 1, 0];
  const indices: number[] = [];
  const count = around.length;
  for (let ring = 0; ring <= EDGE + 1; ring++) {
    const back = ring > EDGE;
    const lean = (Math.min(ring, EDGE) / EDGE) * (Math.PI / 2);
    around.forEach((point, k) => {
      vertices.push(...point, Math.sin(lean), Math.cos(lean), back ? 2 : 1);
      const next = (k + 1) % count;
      const here = 1 + ring * count;
      if (ring === 0) indices.push(0, here + k, here + next);
      else {
        const last = here - count;
        indices.push(last + k, here + k, here + next);
        indices.push(last + k, here + next, last + next);
      }
    });
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
  };
}
