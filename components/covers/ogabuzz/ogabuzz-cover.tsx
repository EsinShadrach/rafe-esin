"use client";
import React from "react";
import { type Art, ramp, ShaderCover } from "../shader-cover";

/**
 * OgaBuzz's cover: the news as a printing drum. It spins to a topic, prints it
 * in blue, and your front page fills up underneath.
 */
export function OgaBuzzCover({ still }: { still?: number }) {
  return (
    <ShaderCover art={art} still={still} className="font-bold tracking-[-0.03em]">
      <div className="absolute inset-x-0 bottom-0 flex h-[13cqh] items-stretch bg-ink text-[4.2cqmin] leading-none text-white">
        <span className="flex items-center bg-[#0f86ea] px-[5cqmin]">OgaBuzz</span>
        <span className="flex items-center gap-[2.6cqmin] pl-[4cqmin]">
          <span className="text-white/50">For you</span>
          {PICKS.map((row) => (
            <span
              key={row}
              data-pick
              className="translate-y-[4cqmin] opacity-0 transition-[transform,opacity] duration-500 ease-expo [&[data-on]]:translate-y-0 [&[data-on]]:opacity-100"
            >
              {TOPICS[row]}
            </span>
          ))}
        </span>
      </div>
    </ShaderCover>
  );
}

const TOPICS = [
  "Politics", "Business", "Weather", "Sports", "Health",
  "Education", "Music", "Tech", "Lifestyle", "World",
] as const;
/** How often each repeats along its row. */
const TIMES = [2, 2, 2, 2, 2, 1, 2, 3, 2, 2] as const;
/** The rows it stops on, in order, and the time it takes over each. */
const PICKS = [0, 3, 6, 7, 9] as const;
const EACH = 2.1;
const SPIN = 1.15;
/** Long enough to read the last one before it all starts again. */
const REST = 1.1;
const LOOP = PICKS.length * EACH + REST;
/** Mid-spin, when a row can slip sideways without anyone seeing. */
const BLUR = SPIN * 0.22;

/** Rows turned by each stop: at least one full turn every time. */
const stops = PICKS.map((row, i) => row + (i + 1) * TOPICS.length);
/** The last stop of the loop before, so the first spin starts from there. */
const START = PICKS[PICKS.length - 1]! - TOPICS.length;

/** Which row faces you at `t`, counting on through the turns. */
const rowAt = (t: number) => {
  const step = Math.max(0, Math.min(PICKS.length - 1, Math.floor(t / EACH)));
  const from = stops[step - 1] ?? START;
  const x = ramp(t - step * EACH, 0, SPIN);
  // Off like a shot, then it settles without going past.
  const eased = x < 0.25 ? 3.2 * x * x : 1 - 0.8 * ((1 - x) / 0.75) ** 3;
  return from + (stops[step]! - from) * eased;
};

const art: Art = {
  loop: LOOP,
  poster: EACH * 2 + 1.7,
  frame: ({ t, cursor, root }) => {
    const step = Math.min(PICKS.length - 1, Math.floor(t / EACH));
    const at = t - step * EACH;
    root.querySelectorAll("[data-pick]").forEach((pick, i) => {
      const on = (i < step || (i === step && at > SPIN + 0.12)) && t < LOOP - 0.45;
      pick.toggleAttribute("data-on", on);
    });
    const row = rowAt(t);
    // The old row stays blue until it's a blur. Then the new one is the one.
    const leaving = at < BLUR;
    return {
      // Rows drift, and the one it lands on has its word in the middle.
      drift: at + (leaving ? (step ? EACH : EACH + REST) : 0) - SPIN - 0.4,
      "middles[1]": TIMES.map((times) => 0.5 / times),
      row,
      // How far it turns in one 60th of a second, for the blur.
      speed: rowAt(t + 1 / 120) - rowAt(t - 1 / 120),
      chosen: leaving ? stops[step - 1] ?? START : stops[step]!,
      printed: leaving
        ? Math.min(1, step)
        : 1 - (1 - ramp(at, SPIN - 0.12, SPIN + 0.5)) ** 4,
      gone: ramp(t, LOOP - 0.4, LOOP),
      tilt: -cursor.y * 0.42 * cursor.held,
      slide: cursor.x * 0.16 * cursor.held,
    };
  },
  pictures: ({ font }) => {
    const page = document.createElement("canvas");
    const pen = page.getContext("2d")!;
    const ROW = 256;
    page.width = 2048;
    page.height = ROW * TOPICS.length;
    TOPICS.forEach((topic, i) => {
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.font = `700 252px ${font}`;
      if ("letterSpacing" in pen) pen.letterSpacing = "-14px";
      pen.fillStyle = "#fff";
      pen.textBaseline = "alphabetic";
      // Stretched a touch so the row joins up with itself.
      const wide = pen.measureText(topic).width + 90;
      const times = TIMES[i]!;
      pen.setTransform(page.width / (wide * times), 0, 0, 1, 0, 0);
      for (let n = 0; n < times; n++) pen.fillText(topic, n * wide + 45, ROW * i + 214);
    });
    return { rows: page };
  },
  shader: `
  uniform float drift, row, speed, chosen, printed, gone, tilt, slide;
  uniform float middles[${TOPICS.length}];
  uniform sampler2D rows;

  const float ROWS = ${TOPICS.length}.0;
  const float AWAY = 3.1;
  const float LENS = 2.85;

  vec3 at(vec2 p, float turn, out float day) {
    // The drum lies on its side: meet it in the plane across its axis.
    vec3 ray = vec3(p.x, p.y, -LENS);
    float a = dot(ray.yz, ray.yz);
    float b = AWAY * ray.z;
    float miss = b * b - a * (AWAY * AWAY - 1.0);
    day = 0.0;
    if (miss < 0.0) return vec3(0.04);
    vec3 hit = vec3(0.0, 0.0, AWAY) + ray * (-b - sqrt(miss)) / a;
    float angle = atan(hit.y, hit.z) + tilt;
    day = hit.z;

    float v = turn - angle / TAU * ROWS + 0.5;
    float line = floor(v);
    float inside = v - line;
    float way = mod(line, 2.0) * 2.0 - 1.0;
    vec2 uv = vec2(
      (hit.x + slide * way) / (TAU / ROWS * 8.0) + way * drift * 0.022 + middles[int(mod(line, ROWS))],
      1.0 - (mod(line, ROWS) + inside) / ROWS
    );
    vec2 dx = vec2(1.0 / size.x, 0.0), dy = vec2(0.0, 1.2 / size.y);
    float ink = textureGrad(rows, uv, dx, dy).a;

    vec3 paper = vec3(0.965, 0.957, 0.93);
    // The chosen row is printed in blue, from one side to the other.
    float mine = step(abs(line - chosen), 0.25);
    float reach = mix(-2.0, 2.0, printed) - gone * 4.0;
    float blue = mine * smoothstep(0.0, 0.02, reach - p.x * 0.98 - inside * 0.12);
    vec3 c = mix(paper, vec3(0.055, 0.525, 0.93), blue);
    c = mix(c, mix(vec3(0.07), vec3(1.0), blue), ink);
    // A rule between rows.
    return mix(c, vec3(0.07), (1.0 - blue) * smoothstep(0.016, 0.008, min(inside, 1.0 - inside)));
  }

  void main() {
    vec2 p = scene(gl_FragCoord.xy) + vec2(0.0, -0.13);
    vec3 sum = vec3(0.0);
    float day = 0.0, d;
    const int TIMES = 9;
    for (int i = 0; i < TIMES; i++) {
      float shift = (float(i) + hash(gl_FragCoord.xy)) / float(TIMES) - 0.5;
      sum += at(p + vec2(0.0, (float(i) - 4.0) / 9.0 * 2.0 / size.y), row + shift * speed, d);
      day += d;
    }
    vec3 c = sum / float(TIMES);
    day /= float(TIMES);

    // Shaded the way a newspaper would: with dots.
    vec2 g = mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / size.y * 78.0;
    float dot_ = length(fract(g) - 0.5);
    float dark = smoothstep(0.93, 0.18, day);
    float r = dark * 0.78;
    float w = fwidth(g.x) * 0.9;
    c = mix(c, vec3(0.06), smoothstep(r + w, r - w, dot_) * step(0.02, dark));
    color = vec4(grain(c), 1.0);
  }
`,
};
