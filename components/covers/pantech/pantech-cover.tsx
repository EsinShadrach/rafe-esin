"use client";
import React from "react";
import { type Art, glide, ramp, ShaderCover } from "../shader-cover";
import { ServerCloud } from "./server-cloud";

/**
 * Pantech's cover: a cloud, made of the servers it runs on. They slide in and
 * lock together, then act out what the platform sells.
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
      <span
        data-acts
        className="absolute bottom-[6.5cqmin] left-[6.5cqmin] flex gap-[3.4cqmin] text-[4cqmin] leading-none"
      >
        {ACTS.map((act) => (
          <span key={act.name} style={{ opacity: 0.45 }}>
            {act.name}
          </span>
        ))}
      </span>
    </ShaderCover>
  );
}

/** What's sold, and when each one is acted out, in seconds. */
const ACTS = [
  { name: "Servers", from: 0, to: 5.1 },
  { name: "Kubernetes", from: 5.1, to: 8.4 },
  { name: "Storage", from: 8.4, to: 11.4 },
  { name: "Networking", from: 11.4, to: 15 },
];
const LOOP = 17;
/** Play starts here, with the cloud whole, to match the still behind it. */
const START = 4.7;

/**
 * The servers that make the shape: which row up from the bottom, the middle,
 * half the width, and how many bays. Two share a row, for the smaller bump.
 */
const SERVERS = [
  { row: 0, x: 0.14, half: 1.12, bays: 6 },
  { row: 1, x: 0.14, half: 1.32, bays: 7 },
  { row: 2, x: 0.13, half: 1.32, bays: 7 },
  { row: 3, x: 0.12, half: 1.1, bays: 6 },
  { row: 4, x: -0.53, half: 0.31, bays: 2 },
  { row: 4, x: 0.42, half: 0.58, bays: 3 },
  { row: 5, x: 0.4, half: 0.34, bays: 2 },
];
/** The row that's added while you watch, the shared row, and a row's height. */
const ADDED = 2;
const PAIR = 4;
const PITCH = 0.216;
/** Half a server's height. The shader has the same number. */
const TALL = 0.0995;

/** Arrives a little too far and settles back. */
const land = (x: number) => 1 + 2 * (x - 1) ** 3 + (x - 1) ** 2;

const art: Art = {
  loop: LOOP,
  poster: 0,
  frame: ({ t, time, cursor, aspect, root }) => {
    const s = (t + START) % LOOP;
    const room = land(ramp(s, 2.7, 3.4));
    const servers: number[] = [];
    const lights: number[] = [];
    SERVERS.forEach((server, i) => {
      const added = server.row === ADDED;
      const side = i % 2 ? 1 : -1;
      const order = i > ADDED ? i - 1 : i;
      const arrive = added ? 3 : 0.15 + order * 0.2;
      const away = 1 - land(ramp(s, arrive, arrive + (added ? 0.95 : 1.15)));
      const leave = ramp(s, 15 + (6 - i) * 0.12, 16.2 + (6 - i) * 0.12) ** 3;
      // Across and out, but the pair would meet: each goes back its own way.
      const out = server.row === PAIR ? side : -side;
      const up = server.row > ADDED ? server.row - 1 + room : server.row;
      servers.push(
        server.x + (added ? 1 : side) * away * 3.8 + out * leave * 4,
        (up - (4 + room) / 2) * PITCH + 0.075,
        server.half,
        server.bays,
      );
      // Off, then amber while it starts, then live.
      const boot = added ? 4 : 1.2 + order * 0.16;
      lights.push(ramp(s, boot, boot + 0.12) + ramp(s, boot + 0.55, boot + 0.7));
    });

    const acts = root.querySelector("[data-acts]")?.children;
    ACTS.forEach((act, i) => {
      const name = acts?.[i] as HTMLElement | undefined;
      const opacity = s >= act.from && s < act.to ? "1" : "0.45";
      if (name && name.style.opacity !== opacity) name.style.opacity = opacity;
    });

    const between = (from: number, to: number, soft: number) =>
      glide(s, from, from + soft) * (1 - glide(s, to - soft, to));
    const pods = between(5.2, 8.3, 0.8);
    const drawers = between(8.5, 11.3, 0.7);

    // On a squarer card, step back until the whole cloud fits.
    const zoom = Math.max(1, 1.62 / aspect);
    const shift = 0.12 * Math.min(1, (zoom - 1) * 4);
    const hand = { x: cursor.x * zoom + shift, y: cursor.y * zoom };

    const bays: number[] = [];
    SERVERS.forEach((server, i) => {
      const x = servers[i * 4]!;
      const y = servers[i * 4 + 1]!;
      const wide = server.half / server.bays;
      const inner = 0.02 + (TALL - 0.02) * pods;
      for (let n = 0; n < server.bays; n++) {
        const middle = x - server.half + wide * (2 * n + 1);
        const first = n === 0;
        const last = n === server.bays - 1;
        // How far it's pulled out towards you.
        const wave = 0.5 + 0.5 * Math.sin(time * 2.7 - middle * 2.3 - i * 1.5);
        const near = Math.exp(
          -((middle - hand.x) ** 2 + (y - hand.y) ** 2) * 9,
        );
        const pull =
          drawers * wave ** 3 * 0.34 +
          pods * 0.05 * Math.sin(time * 3.4 - middle * 4 + i * 1.9) +
          cursor.held * near * 0.3 * (1 - drawers * 0.5);
        bays.push(
          middle,
          y,
          wide - 0.0035 - 0.019 * pods,
          pull,
          first ? TALL : inner,
          last ? TALL : inner,
          i,
          n,
        );
      }
    });

    return {
      time,
      bays,
      "servers[4]": servers,
      "lights[1]": lights,
      pods,
      night: between(11.4, 14.9, 0.7),
      pitch: PITCH,
      frame: [zoom, shift],
      view: [
        -0.27 + Math.sin(time * 0.5) * 0.05 + cursor.x * 0.16 * cursor.held,
        0.2 + Math.cos(time * 0.4) * 0.03 - cursor.y * 0.14 * cursor.held,
      ],
    };
  },
  shader: (canvas) => new ServerCloud(canvas),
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
