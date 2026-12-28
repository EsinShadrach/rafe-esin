"use client";
import React from "react";
import { type Art, glide, ramp, ShaderCover } from "../shader-cover";

/**
 * Playcope's cover: "endless football", taken literally. The ball's blue
 * panels are holes. The camera flies in through one and out of the opposite
 * one, and the next ball is waiting there.
 */
export function PlaycopeCover({ still }: { still?: number }) {
  return (
    <ShaderCover
      art={art}
      still={still}
      className="font-semibold tracking-[-0.03em] text-white"
    >
      <span className="absolute left-[6.5cqmin] top-[6.5cqmin] flex items-center gap-[1.6cqmin] text-[4cqmin] leading-none">
        <svg viewBox="0 0 25 50" fill="currentColor" className="h-[6.4cqmin]">
          <path d={PLAYER} />
        </svg>
        Playcope
      </span>
    </ShaderCover>
  );
}

/** Seconds from one ball to the next. */
const EACH = 6.4;
/** When the dive starts, and how long the next ball has been turning by then. */
const DIVE = 3.7;
/** How far the camera is from the ball's middle, before and after. */
const FAR = 4.7;
const PAST = -0.74;

/** How a ball sits at `age`, which is below zero while it's still inside. */
const turnAt = (age: number) => {
  const left = 1 - ramp(age, DIVE - EACH, DIVE + 0.9);
  const wind = left * left * left;
  return { yaw: wind * 11, pitch: wind * 4.2 };
};

const art: Art = {
  loop: EACH,
  poster: 1.5,
  frame: ({ t, time, cursor }) => {
    const dive = ramp(t, DIVE, EACH);
    // Slow to leave, slower to arrive, and quick through the ball.
    const depth = dive < 0.5 ? 4 * dive ** 3 : 1 - (2 - 2 * dive) ** 3 / 2;
    const distance = FAR + (PAST - FAR) * depth;
    const outer = turnAt(t);
    const inner = turnAt(t - EACH);
    // A cursor turns the ball, until the camera is on its way in.
    const hand = cursor.held * (1 - glide(t, DIVE - 0.6, DIVE + 0.6));
    const next = cursor.held * glide(t, EACH - 0.7, EACH);
    const grip = (hold: number) => ({
      yaw: cursor.x * 0.75 * hold,
      pitch: -cursor.y * 0.75 * hold,
    });
    const now = grip(hand);
    const then = grip(next);
    return {
      time,
      distance,
      turn: turned(outer.yaw + now.yaw, outer.pitch + now.pitch, depth * 0.9),
      nextTurn: turned(inner.yaw + then.yaw, inner.pitch + then.pitch, 0),
      // Where the dive ends is where the next loop starts.
      nextDistance: FAR + distance - PAST,
      next: glide(t, DIVE - 0.9, DIVE + 0.5),
      light: [
        -0.45 + (cursor.x * 0.5 + 0.45) * cursor.held,
        0.62 + (cursor.y * 0.6 - 0.2) * cursor.held,
      ],
    };
  },
  pictures: ({ height, font }) => {
    const page = document.createElement("canvas");
    const pen = page.getContext("2d")!;
    const words = "Endless football ";
    const tall = Math.min(1024, Math.round(height * 0.62));
    const type = `600 ${tall * 0.86}px ${font}`;
    pen.font = type;
    if ("letterSpacing" in pen) pen.letterSpacing = `${-0.055 * tall}px`;
    page.width = Math.min(8192, Math.ceil(pen.measureText(words).width + tall * 0.12));
    page.height = tall;
    pen.font = type;
    if ("letterSpacing" in pen) pen.letterSpacing = `${-0.055 * tall}px`;
    pen.fillStyle = "#fff";
    pen.textBaseline = "middle";
    pen.fillText(words, 0, tall * 0.5);
    return { words: page };
  },
  shader: `
  uniform float time, distance, nextDistance, next;
  uniform mat3 turn, nextTurn;
  uniform vec2 light;
  uniform sampler2D words;

  const float LENS = 2.7;

  /** What's behind the ball, and so what shows through its holes. */
  vec3 behind(vec2 p) {
    vec3 blue = mix(vec3(0.075, 0.36, 1.0), vec3(0.02, 0.2, 0.86), smoothstep(0.0, 2.1, length(p - vec2(-0.5, 0.5))));
    vec2 page = vec2(textureSize(words, 0));
    float tall = 1.3;
    vec2 uv = vec2(p.x / (tall * page.x / page.y) + time * 0.045 + 0.2, p.y / tall + 0.5);
    float ink = texture(words, uv).a * step(abs(p.y), tall * 0.5);
    return mix(blue, vec3(0.93, 0.96, 1.0), ink);
  }

  /**
   * The panel a direction lands in, on a 32-panel ball. x: how far from the
   * nearest seam. y: 1 in the twelve five-sided panels. The ball is the same
   * in every octant, so one is enough, plus the neighbours across its edges.
   */
  vec2 panel(vec3 n) {
    n = abs(n);
    const vec3 FIVE = vec3(0.0, 0.525731, 0.850651) / 0.939234;
    const vec3 SIX = vec3(0.356822, 0.0, 0.934172) / 0.914958;
    const float ONE = 0.577350 / 0.914958;
    float five = max(dot(n, FIVE), max(dot(n, FIVE.zxy), dot(n, FIVE.yzx)));
    float a = -9.0, b = -9.0;
    float six[7] = float[7](
      dot(n, vec3(ONE)),
      dot(n, SIX), dot(n, SIX.zxy), dot(n, SIX.yzx),
      dot(n, SIX * vec3(-1, 1, 1)), dot(n, (SIX * vec3(-1, 1, 1)).zxy), dot(n, (SIX * vec3(-1, 1, 1)).yzx)
    );
    for (int i = 0; i < 7; i++) {
      if (six[i] > a) { b = a; a = six[i]; } else if (six[i] > b) b = six[i];
    }
    return five > a ? vec2(five - a, 1.0) : vec2(a - max(b, five), 0.0);
  }

  const vec3 SEAM = vec3(0.10, 0.16, 0.42);

  /** The ball over \`under\`. Hollow, so you see its far side from inside. */
  vec3 ball(vec3 under, vec2 p, float away, mat3 spin) {
    vec3 ray = normalize(vec3(p, -LENS));
    float b = away * ray.z;
    float miss = b * b - away * away + 1.0;
    if (miss < 0.0 || away < -0.99) return under;
    float reach = sqrt(miss);
    vec3 sun = normalize(vec3(light, 0.62));

    // The far side, from inside.
    float t = reach - b;
    vec3 n = vec3(0.0, 0.0, away) + ray * t;
    vec2 at = panel(spin * n);
    float pixel = 2.0 / size.y * t / LENS;
    float hole = at.y * smoothstep(0.018 - pixel, 0.018 + pixel, at.x);
    float glow = 0.5 - 0.5 * dot(n, sun);
    vec3 lining = mix(vec3(0.03, 0.10, 0.44), vec3(0.36, 0.56, 1.0), glow * glow);
    lining *= mix(0.5, 1.0, smoothstep(0.0, 0.05, at.x));
    vec3 c = mix(lining, under, hole);

    // The near side, unless the camera is past it.
    t = -b - reach;
    if (t > 0.0) {
      n = vec3(0.0, 0.0, away) + ray * t;
      at = panel(spin * n);
      pixel = 2.0 / size.y * t / LENS;
      hole = at.y * smoothstep(0.018 - pixel, 0.018 + pixel, at.x);
      float facing = max(0.0, -dot(n, ray));
      float day = dot(n, sun);
      vec3 leather = mix(vec3(0.16, 0.28, 0.80), vec3(1.0), smoothstep(-0.55, 0.62, day));
      // Puffed panels: each goes down into its seam.
      leather = mix(leather * mix(vec3(0.62, 0.70, 0.95), vec3(1.0), 0.3), leather, smoothstep(0.0, 0.05, at.x));
      leather += pow(max(0.0, dot(reflect(ray, n), sun)), 30.0) * 0.3;
      leather += vec3(0.22, 0.42, 1.0) * pow(1.0 - facing, 3.0) * 0.45 * smoothstep(0.4, -0.6, day);
      leather = mix(leather, SEAM, 0.8 * smoothstep(0.008 + pixel, 0.008 - pixel, at.x));
      c = mix(leather, c, hole);
    }
    return mix(under, c, smoothstep(0.0, fwidth(miss) * 1.2 + 1e-6, miss));
  }

  /** The soft shadow a ball leaves on the wall behind it. */
  float shade(vec2 p, float away) {
    if (away < 1.02) return 0.0;
    float r = LENS / sqrt(away * away - 1.0);
    return 0.5 * smoothstep(1.4, 0.5, length(p / r - vec2(0.14, -0.18))) * smoothstep(1.6, 4.0, away);
  }

  vec3 at(vec2 pixel) {
    vec2 p = scene(pixel);
    vec3 c = behind(p);
    c *= 1.0 - shade(p, distance);
    if (next > 0.001) {
      float away = nextDistance / next;
      c *= 1.0 - shade(p, away) * next;
      c = ball(c, p, away, nextTurn);
    }
    return ball(c, p, distance, turn);
  }

  void main() {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      sum += at(gl_FragCoord.xy + vec2(i & 1, i >> 1) * 0.5 - 0.25);
    }
    color = vec4(grain(sum * 0.25), 1.0);
  }
`,
};

/**
 * Turns a view direction into one on the ball, column by column. With all
 * three at zero the camera looks straight at a five-sided panel.
 */
function turned(yaw: number, pitch: number, roll: number) {
  const [cy, sy, cp, sp, cr, sr] = [
    Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch),
    Math.cos(roll), Math.sin(roll),
  ] as const;
  const spin = (x: number, y: number, z: number) => {
    [x, y] = [x * cr - y * sr, x * sr + y * cr];
    [y, z] = [y * cp - z * sp, y * sp + z * cp];
    [x, z] = [x * cy + z * sy, z * cy - x * sy];
    // Tip straight ahead onto the panel at (0, 0.53, 0.85).
    return [x, y * 0.850651 + z * 0.525731, z * 0.850651 - y * 0.525731];
  };
  return [...spin(1, 0, 0), ...spin(0, 1, 0), ...spin(0, 0, 1)];
}

/** The player from Playcope's logo. */
const PLAYER =
  "M12.7157 25.2093C17.1295 25.2093 20.722 21.7191 20.722 17.4272C20.722 13.1352 17.1295 9.64509 12.7157 9.64509C8.30182 9.64509 4.70929 13.1352 4.70929 17.4272C4.70929 21.7191 8.30182 25.2093 12.7157 25.2093ZM12.7157 24.1717C8.90451 24.1717 5.80832 21.1473 5.80832 17.4272C5.80832 13.7071 8.90451 10.6827 12.7157 10.6827C16.5268 10.6827 19.623 13.7071 19.623 17.4272C19.623 21.1473 16.5268 24.1717 12.7157 24.1717ZM5.2588 50H2.6294C1.18175 50 0 48.8799 0 47.5121V28.4224H1.31765C2.16261 28.4224 2.85393 27.768 2.85393 26.9721C2.85393 26.1762 2.16261 25.5218 1.31765 25.5218H0V17.5333C0 12.1094 3.79343 7.53449 8.98133 6.08419C8.18364 5.45337 7.67549 4.49829 7.67549 3.4253C7.67549 1.53873 9.24722 0 11.1853 0C13.1234 0 14.6951 1.53284 14.6951 3.4253C14.6951 5.31777 14.3642 5.07016 13.8265 5.6715C20.1075 6.30232 25 11.3725 25 17.5333C25 23.6941 19.4044 29.4659 12.503 29.4659C5.60151 29.4659 11.1853 29.4128 10.5531 29.3185C8.89861 31.7121 8.19546 33.6694 7.90002 34.8956V47.5121C7.90002 48.8799 6.71827 50 5.27062 50H5.2588Z";
