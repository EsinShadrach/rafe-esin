"use client";
import React from "react";
import { type Art, glide, ramp, ShaderCover } from "../shader-cover";

/**
 * SaveCircle's cover: how a savings circle works, in liquid. Eight people pay
 * in, one collects the lot, and round it goes until everyone has.
 */
export function SaveCircleCover({ still }: { still?: number }) {
  return (
    <ShaderCover
      art={art}
      still={still}
      className="font-semibold tracking-[-0.03em] text-white"
    >
      <span className="absolute left-[6.5cqmin] top-[6.5cqmin] flex items-center gap-[1.8cqmin] text-[4cqmin] leading-none">
        <svg viewBox="0 0 40 44" fill="none" className="h-[6cqmin]">
          <circle cx="20" cy="24" r="15" stroke="currentColor" strokeWidth="7" />
          <circle cx="20" cy="24" r="6.4" fill="currentColor" />
          <circle cx="20" cy="6.4" r="6" fill="#34e0a8" />
        </svg>
        SaveCircle
      </span>
      <span
        data-round
        className="absolute right-[6.5cqmin] top-[6.5cqmin] text-[4cqmin] leading-[6cqmin] tabular-nums"
      />
      {Array.from({ length: PEOPLE }, (_, i) => (
        <span
          key={i}
          data-person
          className="absolute left-0 top-0 origin-top-left text-[6cqmin] leading-none text-[#6d14c4] [&[data-paid]]:text-white"
        >
          <span className="block -translate-x-1/2 -translate-y-1/2">{i + 1}</span>
        </span>
      ))}
      <span
        data-pot
        className="absolute left-0 top-0 origin-top-left text-[9cqmin] leading-none tracking-[-0.05em] text-[#6d14c4] tabular-nums"
      >
        <span className="block -translate-x-1/2 -translate-y-1/2" />
      </span>
    </ShaderCover>
  );
}

const PEOPLE = 8;
const SHARE = 500;
/** One round, and the pause at the end before the circle starts over. */
const ROUND = 2.7;
const REST = 2.2;
const LOOP = PEOPLE * ROUND + REST;

/** Where person `i` sits, starting at the top and going clockwise. */
const seat = (i: number) => {
  const angle = ((i + 0.5) / PEOPLE) * Math.PI * 2;
  return { x: Math.sin(angle) * 1.2, y: Math.cos(angle) * 0.67 - 0.04 };
};
const seats = Array.from({ length: PEOPLE }, (_, i) => seat(i));

/** Up past 1 and back, once. */
const swell = (t: number, from: number, long: number) => {
  const x = ramp(t, from, from + long);
  return Math.sin(x * Math.PI) * (1 - x);
};

const art: Art = {
  loop: LOOP,
  poster: ROUND * 3 + 1.28,
  frame: ({ t, time, cursor, aspect, root }) => {
    const round = Math.min(PEOPLE - 1, Math.floor(t / ROUND));
    const resting = t >= PEOPLE * ROUND;
    const at = resting ? ROUND : t - round * ROUND;
    const over = t - PEOPLE * ROUND;

    // Each drop is x, y, radius and how green it is.
    const drops: number[] = [];
    const drop = (x: number, y: number, r: number, green: number) =>
      drops.push(x, y, r, green);

    let paidIn = 0;
    const middle = { x: 0, y: -0.04 };
    const people = root.querySelectorAll<HTMLElement>("[data-person]");
    const place = (el: HTMLElement, x: number, y: number, scale: number) => {
      el.style.transform = `translate(${((x / aspect + 1) / 2) * 100}cqw, ${((1 - y) / 2) * 100}cqh) scale(${scale.toFixed(3)})`;
    };

    // Payday: it leaves the middle for whoever's turn it is.
    const going = glide(at, 1.62, 2.1);
    const to = seats[round]!;

    seats.forEach((home, i) => {
      const sway = time * 0.9 + i * 2.1;
      let x = home.x + Math.sin(sway) * 0.014;
      let y = home.y + Math.cos(sway * 1.3) * 0.014;
      // They lean away from a cursor.
      const dx = x - cursor.x;
      const dy = y - cursor.y;
      const push = (Math.exp(-(dx * dx + dy * dy) * 9) * cursor.held * 0.13) /
        Math.max(0.12, Math.hypot(dx, dy));
      x += dx * push;
      y += dy * push;

      const order = (i - round + PEOPLE) % PEOPLE;
      const leaves = 0.12 + order * 0.085;
      const share = glide(at, leaves, leaves + 0.5);
      if (!resting) paidIn += glide(at, leaves + 0.36, leaves + 0.5);

      // Green once they've collected, until the circle starts over.
      const collected = i < round || resting ? 1 : i === round ? glide(at, 1.95, 2.15) : 0;
      const reset = resting ? glide(over, 1.0 + i * 0.09, 1.3 + i * 0.09) : 0;
      const green = collected * (1 - reset);
      const grows =
        (i === round ? swell(at, 1.96, 0.72) * 0.17 : 0) +
        (resting ? swell(over, 0.1 + i * 0.05, 0.5) * 0.06 + swell(over, 1.0 + i * 0.09, 0.5) * 0.05 : 0) -
        (resting ? 0 : swell(at, leaves, 0.6) * 0.055);
      const r = 0.152 + grows;
      drop(x, y, r, green);
      const el = people[i];
      if (el) {
        place(el, x, y, r / 0.152);
        el.toggleAttribute("data-paid", green > 0.5);
      }
      if (!resting && share > 0 && share < 1) {
        drop(
          x + (middle.x - x) * share,
          y + (middle.y - y) * share,
          0.074 * Math.min(1, share * 8, (1 - share) * 8),
          0,
        );
      }
    });

    const full = paidIn / PEOPLE;
    const pot = 0.355 * Math.sqrt(full) * (1 - going) + swell(at, 1.0, 0.5) * 0.03;
    if (!resting && pot > 0.01) drop(middle.x, middle.y, pot, 0);
    if (!resting && going > 0 && going < 1) {
      drop(
        middle.x + (to.x - middle.x) * going,
        middle.y + (to.y - middle.y) * going,
        0.2 * Math.min(1, going * 5, (1 - going) * 4),
        going,
      );
    }
    if (cursor.held > 0.01) drop(cursor.x, cursor.y, 0.062 * cursor.held, 0);

    const total = root.querySelector<HTMLElement>("[data-pot]");
    if (total) {
      place(total, middle.x, middle.y, Math.min(1, pot / 0.33));
      total.style.opacity = String(resting ? 0 : glide(full, 0.1, 0.35) * (1 - glide(at, 1.55, 1.75)));
      write(total.firstElementChild, `$${(Math.round(paidIn) * SHARE).toLocaleString("en")}`);
    }
    write(root.querySelector("[data-round]"), `Round ${round + 1} of ${PEOPLE}`);

    const count = drops.length / 4;
    while (drops.length < 20 * 4) drops.push(0, 0, 0, 0);
    return { "drops[4]": drops, count, held: cursor.held, cursor: [cursor.x, cursor.y], time };
  },
  shader: `
  uniform vec4 drops[20];
  uniform float count, held, time;
  uniform vec2 cursor;

  /** Distance to the liquid, and how green it is there. */
  vec2 liquid(vec2 p) {
    const float K = 15.0;
    float sum = 0.0, green = 0.0, near = 0.0;
    for (int i = 0; i < 20; i++) {
      if (float(i) >= count) break;
      vec4 drop = drops[i];
      if (drop.z < 0.004) continue;
      float w = exp(-K * (length(p - drop.xy) - drop.z));
      sum += w;
      float mine = w * w;
      near += mine;
      green += mine * drop.w;
    }
    return vec2(-log(sum + 1e-9) / K, green / (near + 1e-9));
  }

  void main() {
    vec2 p = scene(gl_FragCoord.xy);
    vec2 here = liquid(p);
    vec2 e = vec2(0.004, 0.0);
    vec2 slope = vec2(liquid(p + e.xy).x, liquid(p + e.yx).x) - here.x;
    slope = slope / max(length(slope), 1e-6);

    vec3 ground = mix(vec3(0.62, 0.24, 1.0), vec3(0.42, 0.06, 0.82), smoothstep(0.0, 2.0, length(p - vec2(0.0, 0.25))));
    // The track they sit round.
    vec2 q = (p + vec2(0.0, 0.04)) / vec2(1.2, 0.67);
    float track = abs(length(q) - 1.0) / fwidth(length(q));
    ground += 0.16 * smoothstep(2.2, 0.8, track);
    // Shadow.
    float under = liquid(p + vec2(-0.03, 0.065)).x;
    ground *= 1.0 - 0.34 * smoothstep(0.075, -0.05, under);

    // A rounded edge, as if it were lying on glass.
    float rise = clamp(-here.x / 0.21, 0.0, 1.0);
    float up = sqrt(1.0 - (1.0 - rise) * (1.0 - rise));
    vec3 n = normalize(vec3(slope * (1.0 - rise) * (1.0 - 0.35 * rise), 0.3 + up));
    vec3 sun = normalize(vec3(mix(vec2(-0.45, 0.75), (cursor - p) * 0.8, held * 0.5), 0.8));
    float day = max(0.0, dot(n, sun));
    vec3 milk = mix(vec3(0.80, 0.66, 1.0), vec3(1.0), smoothstep(0.35, 0.95, day));
    vec3 mint = mix(vec3(0.03, 0.44, 0.33), vec3(0.17, 0.80, 0.58), smoothstep(0.3, 1.0, day));
    vec3 body = mix(milk, mint, smoothstep(0.25, 0.75, here.y));
    float shine = pow(max(0.0, dot(reflect(vec3(0, 0, -1), n), sun)), 42.0);
    body += shine * mix(0.7, 0.3, here.y);

    float pixel = 2.0 / size.y;
    color = vec4(grain(mix(ground, body, smoothstep(pixel, -pixel, here.x))), 1.0);
  }
`,
};

function write(el: Element | null, text: string) {
  if (el && el.textContent !== text) el.textContent = text;
}
