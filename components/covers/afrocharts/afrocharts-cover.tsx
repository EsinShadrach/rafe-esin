"use client";
import React from "react";
import { type Art, glide, ShaderCover } from "../shader-cover";
import { AFRICA } from "./africa";

/**
 * AfroCharts' cover: its logo, played loud. Every hit of a 3-2 clave pushes
 * one more ring out of Africa, and the hit travels outwards through the rest.
 */
export function AfroChartsCover({ still }: { still?: number }) {
  return (
    <ShaderCover art={art} still={still} className="font-bold tracking-[-0.03em]">
      <span data-africa className="absolute left-0 top-0 origin-top-left">
        <svg
          viewBox={AFRICA.viewBox}
          className="block h-[40cqmin] -translate-x-1/2 -translate-y-1/2 fill-ink"
        >
          <path d={AFRICA.path} transform={AFRICA.transform} />
        </svg>
      </span>
      <span className="absolute bottom-[6.5cqmin] left-[6.5cqmin] flex items-center gap-[2.4cqmin] rounded-full bg-ink py-[2.6cqmin] pl-[3.4cqmin] pr-[4cqmin] text-[4.4cqmin] leading-none text-white">
        <span className="flex h-[4.4cqmin] items-end gap-[0.7cqmin]">
          {["#d72830", "#ffe713", "#0ba253"].map((color) => (
            <span
              key={color}
              data-bar
              className="h-full w-[1.1cqmin] origin-bottom"
              style={{ background: color }}
            />
          ))}
        </span>
        AfroCharts
      </span>
    </ShaderCover>
  );
}

/** Sixteenth notes at 108 beats a minute. */
const STEP = 60 / 108 / 4;
const BAR = STEP * 16;
const BARS = 4;
const CLAVE = [0, 3, 6, 10, 12];
/** Twenty hits, four colours: it ends on the colour it began with. */
const HITS = Array.from({ length: BARS }, (_, bar) =>
  CLAVE.map((step) => bar * BAR + step * STEP),
).flat();
const LOOP = BAR * BARS;
const KICK = STEP * 4;
/** The size of the white circle. */
const CORE = 0.62;

const art: Art = {
  loop: LOOP,
  poster: HITS[8]! + 0.16,
  frame: ({ t, time, cursor, aspect, root }) => {
    const pushed = HITS.reduce((sum, hit) => sum + glide(t, hit, hit + 0.36), 0);
    // How long ago the last few hits were, counting back into the last loop.
    const ago = HITS.map((hit) => (t - hit + LOOP) % LOOP)
      .sort((a, b) => a - b)
      .slice(0, 6);
    const beat = Math.exp(-(t % KICK) * 7);
    const last = Math.exp(-ago[0]! * 7);

    // The rings bunch up towards the cursor, as they do to the right in the logo.
    const reach = Math.hypot(cursor.x, cursor.y);
    const hold = cursor.held * Math.min(1, reach * 2);
    const lean = { x: 0.97 + (cursor.x / (reach || 1) - 0.97) * hold, y: 0.24 + (cursor.y / (reach || 1) - 0.24) * hold };
    const long = Math.hypot(lean.x, lean.y) || 1;
    const middle = { x: 0.24 + cursor.x * 0.07 * cursor.held, y: 0.06 + cursor.y * 0.07 * cursor.held };

    const africa = root.querySelector<HTMLElement>("[data-africa]");
    if (africa) {
      // The white circle sits back from the middle, like every other ring.
      const back = CORE * 0.4 * Math.min(1, long);
      const x = (((middle.x - (lean.x / long) * back) / aspect + 1) / 2) * 100;
      const y = ((1 - middle.y + (lean.y / long) * back) / 2) * 100;
      africa.style.transform = `translate(${x}cqw, ${y}cqh) scale(${(1 + beat * 0.045 + last * 0.05).toFixed(4)})`;
    }
    root.querySelectorAll<HTMLElement>("[data-bar]").forEach((bar, i) => {
      const level = 0.3 + 0.45 * Math.exp(-ago[i]! * 4) + 0.25 * Math.abs(Math.sin(time * (5 + i * 2.3)));
      bar.style.transform = `scaleY(${Math.min(1, level).toFixed(3)})`;
    });
    return {
      pushed,
      "ago[1]": ago,
      beat,
      time,
      lean: [lean.x / long, lean.y / long],
      middle: [middle.x, middle.y],
      squeeze: 0.4 * Math.min(1, long),
    };
  },
  shader: `
  uniform float pushed, beat, time, squeeze;
  uniform float ago[6];
  uniform vec2 lean, middle;

  const vec3 RED = vec3(0.843, 0.157, 0.188);
  const vec3 YELLOW = vec3(1.0, 0.905, 0.075);
  const vec3 GREEN = vec3(0.043, 0.635, 0.325);
  const vec3 INK = vec3(0.058);

  vec3 band(float i) {
    i = mod(i, 4.0);
    return i < 0.5 ? RED : i < 1.5 ? YELLOW : i < 2.5 ? GREEN : INK;
  }

  void main() {
    vec2 p = scene(gl_FragCoord.xy) - middle;

    // Which circle of the family this is on, each set a little further back.
    float along = squeeze * dot(p, lean);
    float open = 1.0 - squeeze * squeeze;
    float r = (along + sqrt(along * along + open * dot(p, p))) / open;

    // Sound: every hit leaves the middle and shakes each ring as it passes.
    float angle = atan(p.y, p.x);
    float loud = 0.0;
    for (int i = 0; i < 6; i++) {
      float since = ago[i] - (r - 0.5) * 0.34;
      loud += exp(-max(since, 0.0) * 6.5) * smoothstep(-0.05, 0.03, since);
    }
    float wave = sin(angle * 9.0 + time * 2.0) * 0.55 + sin(angle * 17.0 - time * 3.1) * 0.35 + sin(angle * 5.0 + r * 4.0) * 0.4;
    r += wave * loud * 0.021 * smoothstep(0.45, 0.9, r);

    const float CORE = ${CORE};
    const float WIDE = 0.27;
    float core = CORE + beat * 0.02;
    float at = (r - core) / WIDE - fract(pushed);
    float i = floor(at);
    float inside = at - i;
    float w = fwidth(at) * 0.75;
    // The newest ring slides out from under the middle.
    float n = i - floor(pushed);
    vec3 c = mix(band(n - 1.0), band(n), smoothstep(0.0, w, inside));
    // Each lies on the next, with a little shade under its edge.
    c *= 1.0 - 0.22 * smoothstep(0.26, 0.0, inside) * smoothstep(core, core + 0.05, r);
    float edge = fwidth(r) * 0.75;
    c = mix(vec3(0.985, 0.98, 0.96), c, smoothstep(core - edge, core + edge, r));
    color = vec4(grain(c), 1.0);
  }
`,
};
