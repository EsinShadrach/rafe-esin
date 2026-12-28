"use client";
import React from "react";
import { type Art, glide, ramp, ShaderCover } from "../shader-cover";

/**
 * Orbits' cover: a push falls into orbit, builds on the way round, and lands
 * live. Every light on the planet is an app somebody deployed.
 */
export function OrbitsCover({ still }: { still?: number }) {
  return (
    <ShaderCover
      art={art}
      still={still}
      className="font-semibold tracking-[-0.02em] text-white"
    >
      <span className="absolute left-[6.5cqmin] top-[6.5cqmin] flex items-center gap-[1.8cqmin] text-[4.2cqmin] leading-none">
        <svg viewBox="113.256 124.571 249.162 249.163" className="h-[5.6cqmin]">
          <path d={MARK} fill="currentColor" fillRule="evenodd" />
        </svg>
        Orbits
      </span>
      <div className="absolute inset-x-[6.5cqmin] bottom-[6.5cqmin] flex items-center justify-between text-[3.6cqmin] leading-none">
        <span className="flex gap-[4cqmin]">
          {STAGES.map(([stage]) => (
            <span
              key={stage}
              data-stage
              className="text-white/30 transition-colors duration-300 [&[data-on]]:text-white"
            >
              {stage}
            </span>
          ))}
        </span>
        <span
          data-live
          className="flex translate-y-[2cqmin] items-center gap-[1.6cqmin] opacity-0 transition-[transform,opacity] duration-500 ease-expo [&[data-on]]:translate-y-0 [&[data-on]]:opacity-100"
        >
          <span className="h-[1.8cqmin] w-[1.8cqmin] rounded-full bg-[#4ade80]" />
          Live at storefront.theorbits.app
        </span>
      </div>
    </ShaderCover>
  );
}

const LANDS = 4.7;
const LOOP = 9;
/** What a deploy goes through, and when it gets there. */
const STAGES = [
  ["Push", 0.3],
  ["Install", 1.5],
  ["Build", 2.8],
  ["Deploy", 4.1],
] as const;

const PLANET = 0.6;
const POINTS = 34;
type Spot = [number, number, number];

/** Turns the flat ring into the tilted one you see. */
const tilt = (x: number, y: number): Spot => {
  const lean = 0.36;
  const open = 0.3;
  const [u, v, z] = [x, y * open, y * Math.sqrt(1 - open * open)];
  return [
    u * Math.cos(lean) - v * Math.sin(lean),
    u * Math.sin(lean) + v * Math.cos(lean),
    -z,
  ];
};

/** Where the commit is, `s` seconds in. */
const commitAt = (s: number): Spot => {
  const x = ramp(s, 0, LANDS);
  const fall = x < 0.86 ? 1.62 - 0.72 * (x / 0.86) : 0.9 - 0.3 * ((x - 0.86) / 0.14) ** 1.6;
  const angle = -Math.PI / 2 - 0.35 - Math.PI * 2 * 3.25 * (1 - x) ** 0.9;
  return tilt(Math.cos(angle) * fall, Math.sin(angle) * fall);
};
const landing = commitAt(LANDS);
const landed = Math.hypot(...landing);

const art: Art = {
  loop: LOOP,
  poster: 3.2,
  frame: ({ t, time, cursor, root }) => {
    const over = glide(t, LOOP - 0.7, LOOP);
    root.querySelectorAll("[data-stage]").forEach((stage, i) => {
      stage.toggleAttribute("data-on", t >= STAGES[i]![1] && t < LOOP - 0.5);
    });
    root
      .querySelector("[data-live]")
      ?.toggleAttribute("data-on", t > LANDS + 0.25 && t < LOOP - 0.5);

    // The tail catches up with the head once it has landed.
    const trail: number[] = [];
    for (let i = 0; i < POINTS; i++) {
      trail.push(...commitAt(Math.min(LANDS, Math.max(0, t - i * 0.021))));
    }
    return {
      "trail[3]": trail,
      flying: glide(t, 0.05, 0.5) * (1 - ramp(t, LANDS + 0.5, LANDS + 0.75)),
      wave: t - LANDS,
      live: glide(t, LANDS, LANDS + 0.4) * (1 - over),
      landing: landing.map((n) => n / landed),
      time,
      sun: [
        -0.62 + (cursor.x * 0.9 + 0.62) * cursor.held,
        0.55 + (cursor.y * 0.95 - 0.55) * cursor.held,
      ],
    };
  },
  shader: `
  uniform vec3 trail[${POINTS}];
  uniform vec3 landing;
  uniform vec2 sun;
  uniform float flying, wave, live, time;

  const float PLANET = ${PLANET};
  const vec3 GREEN = vec3(0.29, 0.87, 0.50);

  /** A thin tilted ring round the planet, with one small moon on it. */
  float orbit(vec2 p, float wide, float lean, float open, float start, bool hidden) {
    float c = cos(lean), s = sin(lean);
    vec2 q = vec2(c * p.x + s * p.y, (c * p.y - s * p.x) / open);
    float r = length(q);
    float px = fwidth(r);
    bool behind = q.y > 0.0;
    if (behind && hidden) return 0.0;
    float line = smoothstep(px * 1.4, 0.0, abs(r - wide)) * (behind ? 0.13 : 0.26);
    vec2 moon = wide * vec2(cos(start), sin(start) * open);
    vec2 at = vec2(c * p.x + s * p.y, c * p.y - s * p.x);
    bool far = sin(start) > 0.0;
    float d = length(at - moon);
    if (!(far && hidden)) line = max(line, smoothstep(0.014, 0.010, d) * (far ? 0.45 : 0.95));
    return line;
  }

  void main() {
    vec2 p = scene(gl_FragCoord.xy) - vec2(0.0, 0.03);
    float r = length(p);
    vec3 day = normalize(vec3(sun, 0.32));
    vec3 tint = mix(vec3(1.0), GREEN, live * 0.85);

    // Stars, and the glow on the side of the light.
    vec3 c = vec3(0.022, 0.023, 0.026);
    vec2 cell = floor(p * 24.0);
    float star = step(0.955, hash(cell)) * hash(cell + 7.0);
    vec2 off = fract(p * 24.0) - 0.3 - 0.4 * vec2(hash(cell + 2.0), hash(cell + 3.0));
    c += star * smoothstep(0.075, 0.0, length(off)) * 0.55;
    float side = 0.5 + 0.5 * dot(p / max(r, 0.001), normalize(sun + 1e-4));
    float halo = max(r - PLANET, 0.0);
    c += tint * (exp(-halo * 17.0) * 0.55 + exp(-halo * 4.0) * 0.16) * pow(side, 2.2);

    bool planet = r < PLANET;
    if (planet) {
      vec3 n = vec3(p, sqrt(PLANET * PLANET - r * r)) / PLANET;
      float lit = max(0.0, dot(n, day));
      c = vec3(0.016, 0.017, 0.020) + vec3(0.10, 0.105, 0.12) * lit * lit;
      float rim = pow(1.0 - n.z, 2.6);
      c += tint * rim * (0.05 + 1.25 * pow(side, 2.4));

      // Lights in rows of latitude, going round.
      vec3 g = n;
      g.xy = mat2(0.94, -0.34, 0.34, 0.94) * g.xy;
      g.yz = mat2(0.955, -0.296, 0.296, 0.955) * g.yz;
      const float ROWS = 34.0;
      float lat = asin(clamp(g.y, -1.0, 1.0)) / 3.14159 * ROWS;
      float row = floor(lat);
      float round_ = cos((row + 0.5) / ROWS * 3.14159);
      float many = max(4.0, floor(round_ * ROWS * 2.0));
      float lon = (atan(g.x, g.z) + time * 0.10) / TAU * many;
      vec2 id = vec2(mod(floor(lon), many), row);
      vec2 in_ = vec2(fract(lon) - 0.5, fract(lat) - 0.5);
      float px = fwidth(lat);
      float d = length(in_);
      float pick = hash(id + 11.0);
      float app = step(0.80, pick);
      float glow = app * (0.55 + 0.45 * sin(time * (0.6 + pick) + pick * 50.0));
      // The landing sends a wave over the planet, lighting what it passes.
      float away = acos(clamp(dot(n, landing), -1.0, 1.0));
      float front = wave * 1.55;
      float crest = exp(-pow((away - front) * 5.0, 2.0)) * step(0.0, wave) * smoothstep(3.2, 1.4, front);
      float passed = smoothstep(0.0, 0.25, front - away) * live;
      float big = 0.15 + 0.10 * glow + 0.17 * crest + 0.05 * passed;
      float spot = smoothstep(big + px, big - px, d) * smoothstep(0.02, 0.35, n.z);
      vec3 shade = mix(vec3(0.17) + vec3(0.35) * lit, vec3(1.0), glow * 0.85);
      shade = mix(shade, GREEN * (0.5 + 0.6 * glow), passed * 0.85);
      shade = mix(shade, vec3(0.75, 1.0, 0.85), crest);
      c = mix(c, shade, spot);
      c += GREEN * crest * 0.13;
      // Where it came down.
      c += vec3(0.7, 1.0, 0.8) * exp(-away * 16.0) * live * 0.8;
    }
    c = mix(c, c + tint * 0.5, smoothstep(2.5 / size.y, 0.0, abs(r - PLANET)) * pow(side, 2.0));

    c += orbit(p, 0.86, -0.42, 0.24, time * 0.55, planet);
    c += orbit(p, 1.16, 0.16, 0.33, -time * 0.38 + 2.0, planet);
    c += orbit(p, 1.52, -0.16, 0.42, time * 0.27 + 4.0, planet);

    // The commit and its tail.
    float hot = 0.0;
    for (int i = 0; i < ${POINTS - 1}; i++) {
      vec3 a = trail[i], b = trail[i + 1];
      if (planet && a.z < 0.0) continue;
      vec2 q = p - a.xy, e = b.xy - a.xy;
      float d = length(q - e * clamp(dot(q, e) / max(dot(e, e), 1e-7), 0.0, 1.0));
      float old = 1.0 - (float(i) + 0.5) / ${POINTS - 1}.0;
      float thick = 0.0105 * old * (0.8 + 0.35 * a.z);
      float px = 1.5 / size.y;
      hot = max(hot, smoothstep(thick + px, thick - px, d) * old * old);
      hot = max(hot, exp(-d * 34.0) * old * old * 0.35);
    }
    vec3 head = trail[0];
    if (!(planet && head.z < 0.0)) {
      float d = length(p - head.xy);
      hot = max(hot, smoothstep(0.024, 0.019, d));
      hot += exp(-d * 15.0) * 0.6;
    }
    c += mix(vec3(1.0), GREEN, 0.75 * smoothstep(0.7, 0.05, hot)) * hot * flying;
    color = vec4(grain(c), 1.0);
  }
`,
};

/** Orbits' logo: a disc with an oval and a dot cut out of it. */
const MARK =
  "M362.418 249.152C362.418 317.957 306.641 373.734 237.837 373.734C169.033 373.734 113.256 317.957 113.256 249.152C113.256 180.348 169.033 124.571 237.837 124.571C306.641 124.571 362.418 180.348 362.418 249.152ZM239.308 249.173C239.308 311.701 177.851 362.92 144.035 310.325C132.696 292.688 126.118 271.699 126.118 249.173C126.119 226.648 132.697 205.66 144.036 188.023C177.852 135.427 239.308 186.645 239.308 249.173ZM324.239 249.183C324.239 223.066 350.811 216.142 352.397 242.211C352.537 244.514 352.608 246.835 352.608 249.173C352.608 251.518 352.536 253.846 352.396 256.155C350.807 282.223 324.239 275.3 324.239 249.183Z";
