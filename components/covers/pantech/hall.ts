/**
 * A data hall at night, seen from the middle of its aisle. Everything is worked
 * out per pixel: where the ray meets a wall, the floor, the ceiling or the end,
 * then what's painted there. Small things fade to their average before they get
 * too small to draw, so nothing shimmers far away.
 */
export const HALL = `
  /** Story time, how far along the hall, and how far one frame smears. */
  uniform float time, story, z, smear, white, dark, roll, lens;
  /** Where the camera sits and leans, and the torch in your hand. */
  uniform vec2 eye;
  uniform vec3 torch;
  /** Each sign: where it starts, how long, which wall, which line of words. */
  uniform vec4 signs[4];
  uniform sampler2D words;

  /** A bank is one cabinet long. */
  const float LONG = 1.25, W = 1.0, UP = 0.80, DOWN = 0.60, END = 25.0, BANKS = 20.0;
  /** The cabinets: the frame round the door, how deep, and top to bottom. */
  const float GAP = 0.085, DEEP = 0.11, LOW = -0.53, HIGH = 0.60, ROWS = 15.0;
  const vec3 BLUE = vec3(0.075, 0.27, 1.0), PALE = vec3(0.80, 0.90, 1.0);

  /** How much of a pixel, s wide, falls within w of the middle. */
  float bar(float x, float w, float s) {
    return clamp((w - abs(x)) / s + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / s);
  }
  /** The same for something repeated every cell. */
  float bars(float x, float cell, float w, float s) {
    float q = x - cell * round(x / cell);
    return mix(bar(q, w, s), 2.0 * w / cell, smoothstep(0.35, 0.9, s / cell));
  }

  /** The lights bang on from the far end, slower as they get to you. */
  float bank(float id) {
    // All on, and steady: nothing to work out.
    if (story > 5.2) return 1.0;
    float k = (BANKS - 1.0 - clamp(id, 0.0, BANKS - 1.0)) / (BANKS - 1.0);
    float since = story - 1.0 - 2.5 * k * k;
    if (since < 0.0) return 0.0;
    float stutter = 1.0 - 0.8 * step(0.45, hash(vec2(floor(since * 26.0), id + 2.0))) * exp(-since * 8.0);
    return stutter * (1.0 + 1.5 * exp(-since * 5.0));
  }
  /** Light from the three nearest ceiling panels, and from the logo. */
  vec3 lamps(vec3 p, vec3 n) {
    float id = floor(p.z / LONG), sum = 0.0;
    for (float j = -1.0; j < 1.5; j++) {
      vec3 l = vec3(0.0, UP, (id + 0.5 + j) * LONG) - p;
      float d2 = dot(l, l) + 0.04;
      sum += bank(id + j) * max(dot(n, l) + 0.05, 0.0) * (max(l.y, 0.0) + 0.10) / (d2 * d2);
    }
    vec3 to = p - vec3(eye, z);
    float beam = smoothstep(0.90, 0.995, dot(normalize(to), normalize(vec3(torch.xy, lens)))) * torch.z / (0.6 + dot(to, to) * 0.35);
    return PALE * sum * 1.7 + BLUE * exp((p.z - END) * 0.42) * 0.9 + vec3(0.75, 0.86, 1.0) * beam * 0.9;
  }

  /** What's in a cabinet: drives, vents, switches and the odd screen. */
  vec3 rack(vec2 q, float id, float side, float sz, float sy, inout vec3 glow) {
    float tall = (HIGH - LOW) / ROWS, line = (q.y - LOW) / tall;
    float row = floor(line), y = (fract(line) - 0.5) * tall, x = q.x - LONG * 0.5;
    float seed = hash(vec2(id * 3.1 + row, side * 17.0 + 5.0)), body = bar(y, tall * 0.5 - 0.004, sy);
    float tick = floor(time * (3.0 + seed * 5.0));
    vec3 c = vec3(0.25, 0.29, 0.40) * body;
    if (seed < 0.44) {
      float cell = 0.104, n = floor(x / cell), f = x - (n + 0.5) * cell;
      float face = bars(x - cell * 0.5, cell, 0.046, sz) * bar(y, tall * 0.5 - 0.011, sy);
      c = mix(vec3(0.035), vec3(0.38, 0.44, 0.60), face) * body;
      c *= 1.0 - 0.75 * bar(f - 0.012, 0.024, sz) * bar(y - 0.004, 0.011, sy);
      float on = step(0.22, hash(vec2(n + row * 9.0, id))) * mix(1.0, step(0.4, hash(vec2(n + tick, row + id * 5.0))), step(0.5, hash(vec2(n, id + row))));
      glow += BLUE * 3.2 * on * bar(f + 0.034, 0.0055, sz) * bar(y + 0.016, 0.0055, sy);
    } else if (seed < 0.64) {
      float holes = bars(x, 0.021, 0.0068, sz) * bars(y, 0.0165, 0.0056, sy);
      c *= 1.0 - 0.85 * holes * step(abs(x), 0.50);
      glow += PALE * 1.8 * bar(x + 0.515, 0.0045, sz) * bar(y, 0.018, sy);
    } else if (seed < 0.88) {
      float cell = 0.043, n = floor(x / cell);
      float port = bars(x - cell * 0.5, cell, 0.0150, sz) * (bar(y - 0.012, 0.0085, sy) + bar(y + 0.017, 0.0085, sy)) * step(abs(x), 0.473);
      c = mix(c * 0.8, vec3(0.012), port);
      float busy = step(0.42, hash(vec2(n + tick * 1.7, row * 3.0 + id)));
      glow += mix(BLUE, PALE, step(0.75, hash(vec2(n, row)))) * 2.6 * busy * bars(x - cell * 0.5 + 0.009, cell, 0.0042, sz) * bar(y - 0.0275, 0.0035, sy) * step(abs(x), 0.473);
    } else {
      float level = 0.25 + 0.65 * hash(vec2(floor((x + 0.5) / 0.022) + floor(time * 4.0 + seed * 9.0) * 0.37, id));
      float shown = bar(x + 0.30, 0.17, sz) * bar(y, 0.026, sy);
      float graph = bars(x, 0.022, 0.0065, sz) * step(y + 0.024, 0.048 * level);
      glow += shown * (BLUE * 0.35 + vec3(0.35, 0.60, 1.0) * graph * 1.3);
      c *= 1.0 - shown;
      c *= 1.0 - 0.6 * bars(x, 0.052, 0.004, sz) * step(0.0, x);
    }
    return c;
  }

  vec3 wall(vec3 p, vec3 d, float side, float far) {
    float px = far * 1.6 / (size.y * lens), sz = px / max(abs(d.x), 0.04) * max(abs(d.z), 0.2) + smear, sy = px;
    float id = floor(p.z / LONG), u = p.z - id * LONG, edge = min(u, LONG - u), power = bank(id);
    vec3 n = vec3(-side, 0, 0), light = lamps(p, n), glow = vec3(0.0), c;
    float inside = min(min(u - GAP, LONG - GAP - u), min(p.y - LOW, HIGH - p.y));
    if (inside > 0.0) {
      // Through the door, to the machines set back behind it.
      vec3 q = p + d * DEEP / max(abs(d.x), 0.02);
      float v = q.z - id * LONG, within = min(min(v - GAP, LONG - GAP - v), min(q.y - LOW, HIGH - q.y));
      if (within > 0.0) c = rack(vec2(v, q.y), id, side, sz, sy, glow) * light * (0.30 + 0.70 * smoothstep(0.0, 0.20, within + 0.03));
      else c = vec3(0.10, 0.11, 0.14) * light * 0.55 + BLUE * 0.05 * power;
      // The door is glass, so the ceiling slides over it.
      vec3 r = reflect(d, n); float up = (UP - p.y) / max(r.y, 0.001);
      vec3 h = p + r * up;
      if (r.y > 0.0 && abs(h.x) < W) c += PALE * bars(h.z - LONG * 0.5, LONG, 0.42, sz + 0.1) * smoothstep(0.30, 0.20, abs(h.x)) * bank(floor(h.z / LONG)) * (0.05 + 0.5 * pow(1.0 - abs(d.x), 5.0));
    } else {
      c = vec3(0.10, 0.125, 0.19) * light;
      c += vec3(0.5, 0.6, 0.8) * light * exp(inside * 190.0) * 0.22;
      float strip = bar(edge, 0.0125, sz) * bar(p.y - 0.035, 0.52, sy);
      c = mix(c, vec3(0.0), strip) + mix(BLUE, PALE, 0.45) * strip * 3.4 * power;
      c += BLUE * exp(-edge * 20.0) * 0.85 * power;
    }
    // White letters across the doors, as tall as a person.
    for (int i = 0; i < 4; i++) {
      vec4 sign_ = signs[i];
      float a = side < 0.0 ? p.z - sign_.x : sign_.x + sign_.y - p.z, b = (p.y + 0.36) / 0.80;
      if (sign_.z * side < 0.0 || a < 0.0 || a > sign_.y || b < 0.0 || b > 1.0) continue;
      float ink = textureGrad(words, vec2(a * 0.15625, 1.0 - (sign_.w + 1.0 - b) / 4.0), vec2(sz * 0.15625, 0), vec2(0, sy / 3.2)).r;
      c = mix(c, light * 2.3 + vec3(0.30, 0.33, 0.38) * power, ink);
      glow *= 1.0 - ink;
    }
    return c + glow;
  }

  vec3 roof(vec3 p, vec3 d, float far) {
    float px = far * 1.6 / (size.y * lens), sz = px / max(abs(d.y), 0.04) + smear;
    float id = floor(p.z / LONG), u = p.z - (id + 0.5) * LONG, power = bank(id);
    float panel = bar(p.x, 0.25, px) * bar(u, 0.47, sz);
    vec2 q = abs(vec2(p.x, u)) - vec2(0.25, 0.47);
    float away = length(max(q, 0.0)), x = abs(p.x);
    vec3 c = vec3(0.045, 0.055, 0.085) * power * (1.0 - panel) + BLUE * exp(-away * 7.0) * 0.30 * power * (1.0 - panel);
    // Cable trays, hung either side of the lights.
    float tray = bar(x - 0.48, 0.012, px) + bar(x - 0.80, 0.012, px) + bars(p.z, 0.156, 0.014, sz) * step(0.48, x) * step(x, 0.80);
    c = mix(c, vec3(0.20, 0.24, 0.34) * power * (0.35 + 0.65 * exp(-away * 3.0)), clamp(tray, 0.0, 1.0));
    return c + PALE * panel * power * 2.3 * (1.0 - 0.35 * bar(u, 0.006, sz) - 0.35 * bar(p.x, 0.005, px));
  }

  float arc(vec2 p, vec2 middle, vec2 half_, float r) {
    p = vec2(abs(p.x * middle.y - p.y * middle.x), dot(p, middle));
    return (half_.y * p.x > half_.x * p.y ? length(p - half_ * r) : abs(length(p) - r)) - 0.885;
  }
  /** Pantech's mark, as a sign made of light on the end wall. */
  float mark(vec2 p) {
    p = (p - vec2(0.0, -0.10)) / 0.050;
    float d = length(p) - 2.36;
    d = min(d, arc(p, vec2(0.5, 0.8660), vec2(0.8660, -0.5), 5.90));
    d = min(d, arc(p, vec2(0.2079, 0.9781), vec2(0.9945, 0.1045), 9.44));
    d = min(d, arc(p, vec2(-0.1045, 0.9945), vec2(0.7431, 0.6691), 12.98));
    return d * 0.050;
  }
  vec3 finish(vec3 p, float far) {
    float d = mark(p.xy), px = far * 1.6 / (size.y * lens);
    vec3 c = vec3(0.004, 0.010, 0.035) + BLUE * (exp(-max(d, 0.0) * 9.0) * 0.85 + 0.06);
    return mix(c, PALE * 2.8, smoothstep(px, -px, d));
  }

  /** What a ray meets, and how far off. The floor comes back black. */
  vec3 meet(vec3 o, vec3 d, float before, out float far, out bool floor_) {
    float side = d.x < 0.0 ? -1.0 : 1.0;
    float tx = (W - side * o.x) / max(abs(d.x), 1e-5);
    float ty = (d.y < 0.0 ? DOWN + o.y : UP - o.y) / max(abs(d.y), 1e-5);
    float tz = max(END - o.z, 0.001) / d.z;
    far = min(min(tx, ty), tz);
    vec3 p = o + d * far;
    floor_ = false;
    if (far == tz) return finish(p, far + before);
    if (far == tx) return wall(p, d, side, far + before);
    if (d.y >= 0.0) return roof(p, d, far + before);
    floor_ = true;
    return vec3(0.0);
  }

  void main() {
    vec2 at = scene(gl_FragCoord.xy);
    float cr = cos(roll), sr = sin(roll);
    vec2 s = mat2(cr, sr, -sr, cr) * at;
    vec3 o = vec3(eye, z), d = normalize(vec3(s, lens));
    float far, more = 0.0; bool ground, again;
    vec3 c = meet(o, d, 0.0, far, ground);
    if (ground) {
      // Polished tiles, showing the hall upside down and a little blurred.
      vec3 p = o + d * far;
      float px = far * 1.6 / (size.y * lens), sz = px / max(abs(d.y), 0.04) + smear;
      vec3 up = meet(p, normalize(vec3(d.x, -d.y, d.z)), far * 1.6 + 0.6, more, again);
      float seam = max(bars(p.x - 0.25, 0.5, 0.0035, px), bars(p.z, LONG * 0.5, 0.0045, sz));
      vec2 tile = floor(vec2(p.x / 0.5 + 0.5, p.z / (LONG * 0.5)));
      float shine = (0.20 + 0.65 * pow(1.0 - abs(d.y), 4.0)) * (0.88 + 0.24 * hash(tile));
      c = up * shine + vec3(0.030, 0.034, 0.045) * lamps(p, vec3(0, 1, 0));
      c *= 1.0 - 0.7 * seam;
    }
    // The air holds a little light: round each panel, and round the logo.
    float awake = bank(floor(z / LONG) + 3.0);
    c = mix(c, vec3(0.012, 0.045, 0.22) * (0.25 + 0.75 * min(awake, 1.0)), 1.0 - exp(-(far + more) * 0.040));
    float first = floor(z / LONG);
    for (float j = 0.0; j < 7.5; j++) {
      vec3 l = vec3(0.0, UP - 0.02, (first + j + 0.5) * LONG) - o;
      float along = clamp(dot(l, d), 0.0, far + 0.2);
      float miss = length(l - d * along);
      c += vec3(0.20, 0.42, 1.0) * bank(first + j) * exp(-miss * 5.5) * 0.17 / (1.0 + along * 0.35);
    }
    vec2 core = s - (vec2(0.0, -0.05) - eye) * lens / max(END - z, 0.2);
    c += BLUE * exp(-length(core) * max(END - z, 1.0) * 0.42) * 0.45;
    c = 1.0 - exp(-c * 1.65);
    c = mix(c, c * c * (3.0 - 2.0 * c), 0.35);
    c *= 1.0 - 0.32 * smoothstep(0.7, 2.1, length(at));
    // Darker in the corner with the words in it.
    vec2 corner = at + vec2(size.x / size.y, 1.0);
    c *= 1.0 - 0.62 * smoothstep(1.0, 0.35, length(corner * vec2(0.62, 1.7)));
    // Out through the logo, into white, and back to the dark.
    float flood = clamp(pow(white, 5.0) * 1.05 + white * exp(-length(core) * (5.0 - 4.4 * white)) * 1.5, 0.0, 1.0);
    c = mix(c, mix(vec3(0.10, 0.32, 1.0), vec3(0.94, 0.965, 1.0), smoothstep(0.25, 0.95, flood)), flood);
    c = mix(c, vec3(0.94, 0.965, 1.0), dark);
    color = vec4(grain(c), 1.0);
  }
`;
