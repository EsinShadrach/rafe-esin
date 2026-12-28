"use client";
import React from "react";
import { type Art, glide, ramp, ShaderCover } from "../shader-cover";

/**
 * Anda's cover: three rooms, one film. Every cut lights all three at the same
 * moment. When one connection stalls the others wait, and they pick up
 * together, which is the part Anda is really about.
 */
export function AndaCover({ still }: { still?: number }) {
  return (
    <ShaderCover
      art={art}
      still={still}
      className="font-semibold tracking-[-0.02em] text-white"
    >
      <span className="absolute left-[6.5cqmin] top-[5.5cqmin] text-[4.4cqmin] leading-none">
        Anda
      </span>
      <span className="absolute right-[6.5cqmin] top-[5.5cqmin] text-[3.2cqmin] leading-[4.4cqmin] text-white/70">
        Room HKP73K
      </span>
      {["Tobi", "You", "Mariam"].map((name) => (
        <span key={name} data-name className="absolute left-0 top-0 text-[3.2cqmin] leading-none">
          <span className="block -translate-x-1/2 rounded-full bg-black/55 px-[2.4cqmin] py-[1.3cqmin]">
            {name}
          </span>
        </span>
      ))}
    </ShaderCover>
  );
}

const SHOTS = 5;
const SHOT = 2.1;
const FILM = SHOTS * SHOT;
/** Where in the film the connection drops, and for how long. */
const DROPS = SHOT * 2.45;
const STALL = 2.3;
/** How long the others take to notice. */
const NOTICE = 0.3;

const art: Art = {
  loop: FILM + STALL,
  poster: SHOT * 0.5,
  frame: ({ t, time, cursor, aspect, root }) => {
    const stuck = t > DROPS && t < DROPS + STALL;
    const film = t < DROPS ? t : t < DROPS + STALL ? DROPS : t - STALL;
    // The two that are fine run on a little, then wait where they are.
    const others = stuck ? DROPS + Math.min(t - DROPS, NOTICE) : film;
    const caught = t >= DROPS + STALL ? film + NOTICE * (1 - ramp(t, DROPS + STALL, DROPS + STALL + 0.6)) : others;

    // The room under the cursor gets more of the house.
    const wide = (aspect * 2) / 3;
    const share = [0, 1, 2].map((i) => {
      const off = (cursor.x - (i - 1) * wide) / wide;
      return 1 + 0.26 * cursor.held * Math.exp(-off * off * 2.2);
    });
    const all = share[0]! + share[1]! + share[2]!;
    const first = -aspect + (share[0]! / all) * aspect * 2;
    const second = first + (share[1]! / all) * aspect * 2;
    const middles = [(first - aspect) / 2, (first + second) / 2, (second + aspect) / 2];

    root.querySelectorAll<HTMLElement>("[data-name]").forEach((name, i) => {
      name.style.transform = `translate(${((middles[i]! / aspect + 1) / 2) * 100}cqw, 88cqh)`;
    });
    return {
      walls: [first, second],
      "middles[1]": middles,
      "films[1]": [caught, caught, film],
      spinner: glide(t, DROPS + 0.05, DROPS + 0.3) * (1 - glide(t, DROPS + STALL - 0.2, DROPS + STALL)),
      waiting: glide(t, DROPS + NOTICE, DROPS + NOTICE + 0.25) * (1 - glide(t, DROPS + STALL - 0.2, DROPS + STALL)),
      t,
      time,
      back: t - DROPS - STALL,
    };
  },
  shader: `
  uniform vec2 walls;
  uniform float middles[3], films[3];
  uniform float spinner, waiting, t, time, back;

  const float SHOT = ${SHOT.toFixed(2)};
  const float FILM = ${FILM.toFixed(2)};

  float box(vec2 p, vec2 half_, float r) {
    vec2 q = abs(p) - half_ + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  float seg(vec2 p, vec2 a, vec2 b) {
    vec2 q = p - a, d = b - a;
    return length(q - d * clamp(dot(q, d) / dot(d, d), 0.0, 1.0));
  }
  /** 1 inside. Soft by a pixel. */
  float cut(float d) { float w = 1.5 / size.y; return smoothstep(w, -w, d); }

  /** The light each shot throws into a room. */
  vec3 lamp(float film) {
    int shot = int(floor(mod(film, FILM) / SHOT));
    vec3 c = shot == 0 ? vec3(1.0, 0.52, 0.26)
      : shot == 1 ? vec3(0.24, 0.46, 1.0)
      : shot == 2 ? vec3(1.0, 0.17, 0.13)
      : shot == 3 ? vec3(0.96, 0.24, 0.90)
      : vec3(0.18, 0.95, 0.58);
    return c * (0.94 + 0.06 * sin(film * 9.0) * sin(film * 3.7));
  }

  float ridge(float x, float seed) {
    return sin(x * 2.1 + seed) * 0.5 + sin(x * 4.7 + seed * 2.3) * 0.24 + abs(sin(x * 7.9 + seed * 1.7)) * 0.16;
  }

  /** The film itself: q runs -1.78 to 1.78 across, -1 to 1 up. */
  vec3 picture(vec2 q, float film) {
    film = mod(film, FILM);
    int shot = int(floor(film / SHOT));
    float l = fract(film / SHOT);
    vec3 c;
    if (shot == 0) {
      // A boat crosses the sunset.
      float sea = -0.28;
      c = mix(vec3(1.0, 0.70, 0.32), vec3(0.80, 0.20, 0.42), smoothstep(-0.3, 1.0, q.y));
      vec2 sun = vec2(0.35, 0.14 - l * 0.10);
      c = mix(c, vec3(1.0, 0.93, 0.68), cut(length(q - sun) - 0.46));
      if (q.y < sea) {
        float deep = sea - q.y;
        c = mix(vec3(0.86, 0.32, 0.36), vec3(0.30, 0.08, 0.28), smoothstep(0.0, 0.75, deep));
        float row = floor(pow(deep, 0.72) * 15.0);
        float path = (0.50 - deep * 0.30) * (0.55 + 0.6 * hash(vec2(row, 2.0))) + sin(film * 3.0 + row * 2.0) * 0.03;
        float band = fract(pow(deep, 0.72) * 15.0);
        c = mix(c, vec3(1.0, 0.82, 0.50), cut((abs(q.x - sun.x) - path) * 0.3) * step(band, 0.62) * 0.9);
      }
      vec2 boat = q - vec2(-0.75 + l * 0.35, sea + 0.02);
      float hull = max(box(boat, vec2(0.20, 0.05), 0.03), 0.0);
      float sail = max(max(-boat.x + 0.01, boat.x * 1.9 + boat.y - 0.52), 0.07 - boat.y);
      float jib = max(max(boat.x + 0.03, -boat.x * 2.4 + boat.y - 0.44), 0.07 - boat.y);
      c = mix(c, vec3(0.16, 0.04, 0.16), max(cut(hull - 0.001), max(cut(sail), cut(jib))));
    } else if (shot == 1) {
      // Mountains by moonlight.
      c = mix(vec3(0.16, 0.36, 0.86), vec3(0.02, 0.05, 0.24), smoothstep(-0.5, 1.0, q.y));
      vec2 star = floor(q * 14.0);
      c += step(0.965, hash(star)) * smoothstep(0.20, 0.02, length(fract(q * 14.0) - 0.5)) * smoothstep(0.0, 0.6, q.y);
      vec2 moon = q - vec2(-0.62, 0.42);
      c += vec3(0.35, 0.5, 0.9) * exp(-length(moon) * 2.6) * 0.8;
      c = mix(c, vec3(0.93, 0.96, 1.0), cut(length(moon) - 0.27));
      for (int i = 0; i < 3; i++) {
        float f = float(i);
        float top = -0.10 - f * 0.26 + ridge(q.x * (0.9 - f * 0.12) + l * (0.12 + f * 0.16), 1.0 + f * 5.0) * (0.42 - f * 0.08);
        c = mix(c, mix(vec3(0.16, 0.32, 0.72), vec3(0.01, 0.03, 0.12), (f + 0.4) / 2.4), cut((q.y - top) * 0.6));
      }
    } else if (shot == 2) {
      // Two suns, one traveller.
      c = mix(vec3(1.0, 0.36, 0.16), vec3(0.46, 0.02, 0.10), smoothstep(-0.5, 1.0, q.y));
      c = mix(c, vec3(1.0, 0.72, 0.42), cut(length(q - vec2(0.72, 0.34)) - 0.32));
      c = mix(c, vec3(1.0, 0.55, 0.30), cut(length(q - vec2(0.08, 0.60)) - 0.12));
      float far = -0.18 + sin(q.x * 1.6 + 0.6) * 0.13;
      c = mix(c, vec3(0.62, 0.10, 0.10), cut((q.y - far) * 0.8));
      float near = -0.50 + sin(q.x * 1.1 + 2.4 + l * 0.1) * 0.20;
      vec2 who = q - vec2(-0.55 + l * 0.22, -0.50 + sin((-0.55 + l * 0.22) * 1.1 + 2.4 + l * 0.1) * 0.20);
      float walk = sin(film * 11.0) * 0.05;
      float body = min(box(who - vec2(0.0, 0.22), vec2(0.045, 0.10), 0.04), length(who - vec2(0.0, 0.38)) - 0.05);
      body = min(body, min(seg(who, vec2(0.0, 0.14), vec2(walk, 0.0)), seg(who, vec2(0.0, 0.14), vec2(-walk, 0.0))) - 0.02);
      c = mix(c, vec3(0.15, 0.0, 0.03), max(cut(body), cut((q.y - near) * 0.8)));
    } else if (shot == 3) {
      // Down a neon corridor.
      float d = max(abs(q.x) * 0.62, abs(q.y));
      float deep = 0.55 / (d + 0.05) + film * 2.6;
      float ring = smoothstep(0.34, 0.5, abs(fract(deep) - 0.5));
      vec3 tube = mix(vec3(1.0, 0.18, 0.72), vec3(0.36, 0.28, 1.0), step(0.5, fract(floor(deep + 0.5) * 0.5)));
      c = mix(vec3(0.10, 0.0, 0.16), tube * 1.15, ring) * smoothstep(0.0, 0.55, d);
      c += vec3(1.0, 0.7, 1.0) * exp(-d * 7.0) * 1.2;
    } else {
      // Northern lights over the trees.
      c = mix(vec3(0.02, 0.20, 0.20), vec3(0.01, 0.04, 0.12), smoothstep(-0.6, 1.0, q.y));
      for (int i = 0; i < 3; i++) {
        float f = float(i);
        float base = -0.12 + f * 0.26 + sin(q.x * (1.5 + f * 0.6) + film * 0.8 + f * 2.0) * 0.16;
        float up = q.y - base;
        c += mix(vec3(0.15, 1.0, 0.55), vec3(0.20, 0.45, 1.0), clamp(up * 1.3, 0.0, 1.0))
          * exp(-max(up, 0.0) * 3.2) * smoothstep(-0.05, 0.02, up)
          * (0.55 + 0.30 * sin(q.x * 17.0 + f * 4.0 + film * 2.0)) * 0.62;
      }
      float x = q.x * 5.0 + l * 0.25;
      float tree = 1.0 - abs(fract(x) - 0.5) * 2.0;
      float high = 0.22 + hash(vec2(floor(x), 3.0)) * 0.34;
      c = mix(c, vec3(0.0, 0.04, 0.05), cut((q.y + 0.92 - tree * high * 1.5 - 0.10) * 0.3));
    }
    return c;
  }

  /** Who's in each room, from behind. */
  float people(vec2 p, int room) {
    float breath = sin(time * 1.6 + float(room) * 2.0) * 0.006;
    p.y -= breath;
    if (room == 0) {
      vec2 a = p - vec2(0.02, -0.33);
      float d = length(a * vec2(1.0, 1.06)) - 0.155;
      return min(d, box(p - vec2(0.02, -0.68), vec2(0.20, 0.20), 0.15));
    }
    if (room == 1) {
      vec2 a = p - vec2(-0.19, -0.37), b = p - vec2(0.17, -0.40);
      float d = min(length(a * vec2(1.1, 1.0)) - 0.105, length(a - vec2(0.0, 0.135)) - 0.052);
      d = min(d, box(p - vec2(-0.19, -0.68), vec2(0.165, 0.185), 0.14));
      d = min(d, length(b * vec2(1.1, 1.0)) - 0.105);
      return min(d, box(p - vec2(0.17, -0.70), vec2(0.18, 0.18), 0.14));
    }
    // Mariam: long hair, down past narrow shoulders.
    vec2 a = p - vec2(-0.13, -0.36);
    float d = length(a * vec2(1.06, 1.0)) - 0.116;
    float fall = clamp((-a.y + 0.02) / 0.30, 0.0, 1.0);
    float hair = max(abs(a.x) - mix(0.097, 0.152, smoothstep(0.0, 1.0, fall)) - 0.006 * fall * sin(a.y * 46.0), abs(a.y + 0.14) - 0.16);
    d = min(d, hair * 0.9);
    d = min(d, box(p - vec2(-0.13, -0.72), vec2(0.172, 0.17), 0.13));
    // The cat.
    vec2 c = p - vec2(0.29, -0.46);
    d = min(d, length((c + vec2(0.0, 0.06)) * vec2(1.25, 0.9)) - 0.085);
    d = min(d, length(c - vec2(0.0, 0.065)) - 0.056);
    vec2 ear = vec2(abs(c.x) - 0.034, c.y - 0.115);
    d = min(d, max(abs(ear.x) * 1.7 + ear.y - 0.038, -ear.y - 0.03));
    float wag = sin(time * 2.2) * 0.05;
    return min(d, seg(c, vec2(0.07, -0.10), vec2(0.17 + wag, 0.02)) - 0.014);
  }

  float heart(vec2 p) {
    p.x = abs(p.x);
    p.y += 0.5;
    if (p.x + p.y > 1.0) return length(p - vec2(0.25, 0.75)) - 0.3535;
    vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0);
    return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y);
  }

  void main() {
    vec2 p = scene(gl_FragCoord.xy);
    int room = p.x < walls.x ? 0 : p.x < walls.y ? 1 : 2;
    float film = films[room];
    float dim = 1.0 - 0.62 * (room == 2 ? spinner : waiting);
    vec3 key = lamp(film) * mix(1.0, dim, 0.7);
    // They come back together, a touch brighter.
    key *= 1.0 + 0.5 * exp(-back * 3.0) * step(0.0, back);
    vec2 q = vec2(p.x - middles[room], p.y);

    const vec2 TV = vec2(0.0, 0.22);
    const vec2 HALF = vec2(0.505, 0.284);
    float d = box(q - TV, HALF, 0.016);

    // The wall, lit by whatever's on.
    vec3 paint = room == 0 ? vec3(0.42, 0.28, 0.44) : room == 1 ? vec3(0.24, 0.38, 0.44) : vec3(0.46, 0.36, 0.26);
    float light = 1.0 / (1.0 + 5.0 * max(d, 0.0) + 16.0 * max(d, 0.0) * max(d, 0.0));
    vec3 c = paint * (key * light * 1.25 + 0.035);
    // Things on it: a string of lights, a shelf of books, a frame.
    if (room == 0) {
      float sag = 0.80 - 0.10 * cos(fract(q.x * 1.6 + 0.25) * TAU - 3.1416);
      c = mix(c, vec3(0.02), cut(abs(q.y - sag) - 0.003));
      vec2 b = vec2(fract(q.x * 8.0) - 0.5, (q.y - sag + 0.022) * 8.0);
      c = mix(c, vec3(1.0, 0.78, 0.45), smoothstep(0.17, 0.12, length(b)));
      c += vec3(1.0, 0.6, 0.25) * exp(-length(b) * 3.2) * 0.12;
    } else if (room == 1) {
      float shelf = box(q - vec2(0.0, 0.70), vec2(0.42, 0.010), 0.004);
      float x = (q.x + 0.42) * 26.0;
      float tall = 0.07 + 0.07 * hash(vec2(floor(x), 1.0));
      float gap = step(0.22, hash(vec2(floor(x), 9.0)));
      float book = max(abs(q.x) - 0.36, abs(q.y - 0.71 - tall) - tall);
      vec3 spine = 0.5 + 0.5 * cos(TAU * (hash(vec2(floor(x), 4.0)) + vec3(0.0, 0.33, 0.67)));
      c = mix(c, spine * (key * light * 0.7 + 0.03), cut(book) * gap * step(0.08, fract(x)));
      c = mix(c, vec3(0.03) + key * light * 0.35, cut(shelf));
    } else {
      float frame = box(q - vec2(0.20, 0.77), vec2(0.13, 0.13), 0.006);
      c = mix(c, vec3(0.02) + key * light * 0.2, cut(frame));
      vec2 art = q - vec2(0.20, 0.77);
      vec3 inside = mix(vec3(0.85, 0.78, 0.66), vec3(0.80, 0.30, 0.18), cut(length(art + vec2(0.02, 0.03)) - 0.055));
      c = mix(c, inside * (key * light * 0.9 + 0.05), cut(frame + 0.018));
    }

    // The floor.
    if (q.y < -0.40) {
      float near = smoothstep(-0.40, -1.0, q.y);
      vec3 boards = paint * vec3(0.55, 0.42, 0.40);
      c = boards * (key * (0.42 * exp(-q.x * q.x * 5.0) * (1.0 - near) + 0.05) + 0.02);
    }

    // The screen.
    c = mix(c, vec3(0.012), cut(d - 0.016));
    vec2 s = (q - TV) / HALF.y;
    vec3 shown = picture(s, film) * dim;
    float line = box(s - vec2(0.0, -0.90), vec2(1.62, 0.018), 0.018);
    float along = mod(film, FILM) / FILM * 3.24 - 1.62;
    shown = mix(shown, mix(vec3(1.0) * 0.42, vec3(1.0), step(s.x, along)), cut(line * HALF.y) * 0.9);
    if (room == 2) {
      float around = fract(atan(s.x, s.y) / TAU - t * 1.1);
      float ring = abs(length(s) - 0.24) - 0.034;
      shown = mix(shown, vec3(1.0), cut(ring * HALF.y) * spinner * smoothstep(0.1, 0.9, around));
    } else {
      float bars = box(vec2(abs(s.x) - 0.11, s.y), vec2(0.055, 0.22), 0.02);
      shown = mix(shown, vec3(1.0), cut(bars * HALF.y) * waiting);
    }
    c = mix(c, shown, cut(d));

    // Hearts land in every room at once.
    for (int i = 0; i < 5; i++) {
      float f = float(i);
      float age = t - (i < 2 ? 1.15 + f * 0.22 : ${(DROPS + STALL).toFixed(2)} + 0.35 + (f - 2.0) * 0.2);
      if (age < 0.0 || age > 2.2) continue;
      vec2 at = vec2(-0.32 + fract(f * 0.618 + 0.1) * 0.64 + sin(age * 3.0 + f) * 0.03, -0.32 + age * 0.42);
      float big = 0.075 * (0.8 + 0.4 * fract(f * 0.37)) * smoothstep(0.0, 0.18, age);
      float h = heart((q - at) / big) * big;
      float fade = smoothstep(2.2, 1.5, age);
      c = mix(c, vec3(1.0, 0.33, 0.52), cut(h) * fade);
    }

    // The sofa and whoever's on it, edged with the light of the film.
    float who = people(q, room);
    float above = people(q + vec2(0.0, 0.030), room);
    vec3 dark = paint * 0.045;
    c = mix(c, dark + key * 0.95 * smoothstep(-0.028, 0.012, above), cut(who));
    float sofa = min(box(q - vec2(0.0, -0.92), vec2(0.46, 0.30), 0.09), box(vec2(abs(q.x) - 0.47, q.y + 0.98), vec2(0.075, 0.27), 0.07));
    float lip = min(box(q + vec2(0.0, 0.026) - vec2(0.0, -0.92), vec2(0.46, 0.30), 0.09), box(vec2(abs(q.x) - 0.47, q.y + 0.026 + 0.98), vec2(0.075, 0.27), 0.07));
    c = mix(c, paint * 0.09 + key * 0.5 * smoothstep(-0.03, 0.01, lip), cut(sofa));

    // The walls between them.
    float wall = min(abs(p.x - walls.x), abs(p.x - walls.y)) - 0.014;
    c = mix(c, vec3(0.012), cut(wall));
    c = mix(c, vec3(0.012), 0.55 * smoothstep(0.10, 0.0, wall));
    color = vec4(grain(c), 1.0);
  }
`,
};
