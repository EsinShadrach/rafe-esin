"use client";
import React from "react";
import { type Art, glide, ShaderCover } from "../shader-cover";
import { HALL } from "./hall";

/**
 * Pantech's cover: its data hall in Abuja. It's dark until the lights bang on,
 * bank by bank, then you fly past what it sells and out through its logo.
 */
export function PantechCover({ still }: { still?: number }) {
  return (
    <ShaderCover
      art={art}
      still={still}
      className="font-semibold tracking-[-0.03em] text-white"
    >
      <span className="absolute left-[6.5cqmin] top-[6.5cqmin] flex items-center gap-[1.8cqmin] text-[4cqmin] leading-none">
        <OrbitMark />
        Pantech
      </span>
      <span className="absolute bottom-[6.5cqmin] left-[6.5cqmin] text-[4cqmin] leading-none">
        Abuja, Nigeria
      </span>
    </ShaderCover>
  );
}

const LOOP = 13.2;
/** Play starts here, with the lights on, to match the still behind it. */
const START = 4;

/** What's painted along the hall: how far in, and on which wall. */
const SIGNS = [
  { word: "Servers", from: 2.1, side: -1 },
  { word: "Kubernetes", from: 5.6, side: 1 },
  { word: "Storage", from: 11.4, side: -1 },
  { word: "Networking", from: 15.6, side: 1 },
];
/** How long each word is on the wall, once it's been drawn. */
let lengths = SIGNS.map(() => 0);

/** How far along the hall you are. Slow, then faster and faster. */
const travel = (story: number) =>
  story * 0.16 + 0.155 * Math.pow(Math.max(0, story - 3.6), 2.25);

const art: Art = {
  loop: LOOP,
  poster: 0,
  shader: HALL,
  pictures: ({ font }) => {
    const line = 384;
    const canvas = document.createElement("canvas");
    canvas.width = line * 8;
    canvas.height = line * SIGNS.length;
    const ctx = canvas.getContext("2d")!;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = `600 ${line * 1.05}px ${font}`;
    // Not in every browser yet, nor in the types.
    Object.assign(ctx, { letterSpacing: `${line * -0.035}px` });
    lengths = SIGNS.map(({ word }, i) => {
      ctx.fillText(word, 8, line * (i + 0.77));
      return ((ctx.measureText(word).width + 16) / line) * 0.8;
    });
    return { words: canvas };
  },
  frame: ({ t, time, cursor, aspect }) => {
    const story = (t + START) % LOOP;
    const z = travel(story);
    const speed = (travel(story + 0.01) - z) / 0.01;
    const rush = Math.min(1, speed / 5);
    const calm = 1 - rush;
    // Your cursor leans you over, and it's a torch while the lights are off.
    const lean = cursor.held * (0.3 + 0.7 * calm);
    const x = Math.sin(time * 0.5) * 0.03 * calm + cursor.x * 0.16 * lean;
    const y = -0.03 + Math.cos(time * 0.43) * 0.02 * calm + cursor.y * 0.1 * lean;
    return {
      time,
      story,
      z,
      smear: speed * 0.007,
      white: glide(story, 12.2, 12.82),
      dark: 1 - glide(story, 0, 0.8),
      roll: Math.sin(story * 0.8) * 0.05 * rush - cursor.x * 0.03 * lean,
      lens: (1.12 - 0.34 * rush) * Math.min(1, 0.72 + aspect * 0.16),
      eye: [x, y - 0.07 * rush],
      torch: [cursor.x, cursor.y, cursor.held],
      "signs[4]": SIGNS.flatMap(({ from, side }, i) => [from, lengths[i]!, side, i]),
    };
  },
};

/** Pantech's mark, as on its site. */
function OrbitMark() {
  return (
    <svg
      viewBox="0 0 22 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.77}
      strokeLinecap="round"
      className="h-[6cqmin]"
    >
      <circle cx="11.46" cy="13.938" r="2.36" fill="currentColor" stroke="none" />
      <path d="M14.41 19.0484C15.307 18.5304 16.052 17.7855 16.5699 16.8885C17.0878 15.9914 17.3604 14.9738 17.3604 13.938C17.3604 12.9022 17.0878 11.8846 16.5699 10.9876C16.052 10.0905 15.307 9.34558 14.41 8.82767C13.5129 8.30975 12.4954 8.03709 11.4595 8.03709C10.4237 8.03708 9.40613 8.30974 8.50907 8.82765C7.61202 9.34556 6.8671 10.0905 6.34918 10.9875C5.83126 11.8846 5.5586 12.9022 5.55859 13.938" />
      <path d="M20.8496 14.9249C21.0936 12.6045 20.4697 10.276 19.0983 8.38834C17.7269 6.50073 15.7051 5.18777 13.4229 4.70267C11.1407 4.21756 8.7597 4.59468 6.7391 5.7613C4.7185 6.92791 3.20143 8.80138 2.48047 11.0204" />
      <path d="M20.1464 4.29044C18.7944 3.0731 17.2017 2.15351 15.4714 1.59131C13.7412 1.02912 11.9121 0.836872 10.1027 1.02704C8.29341 1.21721 6.54426 1.78554 4.96871 2.69519C3.39315 3.60483 2.02638 4.83548 0.957031 6.30732" />
    </svg>
  );
}
