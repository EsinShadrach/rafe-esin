"use client";
import { Check, MessageSquareText, Server } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import { signals, type Hop, type Moment, type Place } from "./sos";
import { usePlaying } from "./use-playing";

type State = Required<Omit<Moment, "at" | "hop">>;
const START: State = {
  say: signals[0]!.moments[0]!.say!,
  phone: "sending",
  server: "idle",
  reached: 0,
  tries: 1,
};

/** Where each place's edge is, as a share of the width. */
const EDGE: Record<Place, [left: number, right: number]> = {
  phone: [0, 23],
  server: [43.5, 56.5],
  contacts: [75, 100],
};

/** The three contacts, and how far down the picture each one is. */
const contacts = [
  { name: "Amina", y: 24 },
  { name: "Kofi", y: 50 },
  { name: "Ngozi", y: 76 },
];

/** Server to contact, level at both ends. */
const wire = (y: number) => {
  const [from, to] = [EDGE.server[1], EDGE.contacts[0]];
  const middle = (from + to) / 2;
  return `M${from} 50C${middle} 50 ${middle} ${y} ${to} ${y}`;
};
/** Phone to contact, over the top of the server. */
const arc = (y: number) => `M23 50C36 ${y / 4 - 8} 62 ${y / 4 - 8} 75 ${y}`;

/** How HerSafeSpace's SOS copes with a good, a bad and a missing connection. */
export function SosPath() {
  const root = useRef<HTMLDivElement>(null);
  const [signal, setSignal] = useState(0);
  const [run, setRun] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [state, setState] = useState<State>(START);
  const [hops, setHops] = useState<(Hop & { id: string })[]>([]);
  const playing = usePlaying(root);
  const reduceMotion = useReducedMotion();
  const still = Boolean(reduceMotion);

  useEffect(() => {
    const { moments, end } = signals[signal]! as {
      moments: Moment[];
      end: number;
    };
    const apply = ({ at: _, hop: __, ...change }: Moment) =>
      setState((old) => ({ ...old, ...change }));

    setHops([]);
    // Without motion, skip to how it ends.
    if (still) return moments.forEach(apply);
    if (!playing) return;

    const timers = moments.map((moment, i) =>
      setTimeout(() => {
        apply(moment);
        const { hop } = moment;
        if (hop) setHops((all) => [...all, { ...hop, id: `${run}-${i}` }]);
      }, moment.at * 1000),
    );
    // Shows all three in turn until someone picks one.
    timers.push(
      setTimeout(() => {
        if (!chosen) setSignal((signal + 1) % signals.length);
        setRun((n) => n + 1);
      }, end * 1000),
    );
    return () => timers.forEach(clearTimeout);
  }, [chosen, playing, run, signal, still]);

  const choose = (index: number) => {
    setChosen(true);
    setSignal(index);
    setRun((n) => n + 1);
  };

  const offline = state.server === "unreachable";

  return (
    <div ref={root}>
      <div
        role="group"
        aria-label="Choose a connection"
        className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4"
      >
        {signals.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === signal}
            onClick={() => choose(index)}
            className={cn(
              "grid-b flex h-unit items-center px-[calc(var(--unit)*0.36)] text-[clamp(1rem,1.2vw,1.375rem)] font-medium transition-colors duration-300",
              index === signal
                ? "bg-ink text-paper"
                : "bg-paper hover:bg-[#e9e7e2]",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid-b bg-[linear-gradient(120deg,#fff1e4,#ffd2bd_58%,#dfc3ff)] text-[#2b0a4d]">
        <div className="relative h-[clamp(17rem,31vw,38rem)] overflow-hidden">
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 h-full w-full [&_path]:[vector-effect:non-scaling-stroke]"
          >
            <g
              stroke="#2b0a4d"
              strokeWidth={1.25}
              strokeDasharray={offline ? "1 7" : undefined}
              strokeLinecap="round"
              className="transition-opacity duration-500"
              opacity={offline ? 0.35 : 0.55}
            >
              <path d={`M${EDGE.phone[1]} 50H${EDGE.server[0]}`} />
              {contacts.map(({ y }) => (
                <path key={y} d={wire(y)} />
              ))}
            </g>
            {/* The phone network, over the top of the internet. */}
            <g
              stroke="#7a1fd0"
              strokeWidth={2}
              className={cn(
                "transition-opacity duration-700",
                offline && state.phone === "sent" ? "opacity-100" : "opacity-0",
              )}
            >
              {contacts.map(({ y }) => (
                <path key={y} d={arc(y)} />
              ))}
            </g>
          </svg>

          {/* Phone */}
          <div className="absolute inset-y-0 left-0 grid w-1/4 place-items-center">
            <button
              type="button"
              onClick={() => choose(signal)}
              aria-label="Press SOS again"
              className="group relative grid aspect-square w-[min(56%,11rem)] place-items-center rounded-full"
            >
              {["-16%", "-32%"].map((inset, ring) => (
                <span
                  key={inset}
                  className={cn(
                    "sos-halo absolute rounded-full transition-[background-color,opacity] duration-700",
                    state.phone === "sent"
                      ? "bg-[#7a1fd0]/10"
                      : "bg-[#f5405b]/20",
                  )}
                  style={
                    { inset, "--delay": `${ring * 0.18}s` } as React.CSSProperties
                  }
                />
              ))}
              <span
                className={cn(
                  "relative grid h-full w-full place-items-center rounded-full text-white transition-[background-color,transform] duration-500 group-active:scale-95",
                  state.phone === "sent" ? "bg-[#7a1fd0]" : "bg-[#f5405b]",
                )}
              >
                {state.phone === "sent" ? (
                  <Check className="h-[38%] w-[38%]" strokeWidth={2} />
                ) : (
                  <span className="text-[clamp(1rem,2.5vw,3rem)] font-semibold tracking-[-0.03em]">
                    SOS
                  </span>
                )}
              </span>
            </button>
          </div>

          <AnimatePresence>
            {state.phone === "message" ? (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
                className="absolute bottom-[8%] left-[2%] z-10 w-[min(60%,20vw+8rem)] rounded-2xl rounded-bl-sm bg-white px-5 py-4 text-[clamp(0.875rem,1.3vw,1.5rem)] leading-snug tracking-[-0.01em] shadow-[0_1.5rem_3rem_-1rem_rgba(43,10,77,0.35)]"
              >
                I need help. This is where I am:{" "}
                <span className="text-[#7a1fd0] underline">my location</span>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Server */}
          <div
            className={cn(
              "absolute left-1/2 top-1/2 grid aspect-square w-[13%] min-w-[3.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border transition-[background-color,border-color,color,opacity] duration-500",
              offline
                ? "border-dashed border-[#2b0a4d]/40 text-[#2b0a4d]/40"
                : "border-[#2b0a4d] bg-white",
              (state.server === "working" || state.server === "seen") &&
                "!bg-[#2b0a4d] text-white",
            )}
          >
            <Server className="h-[40%] w-[40%]" strokeWidth={1.25} />
          </div>
          <p className="absolute left-1/2 top-[calc(50%+min(6.5vw,8rem))] w-[26%] -translate-x-1/2 pt-3 text-center text-[clamp(0.75rem,1vw,1.0625rem)] font-medium">
            <span key={`${state.server}${state.tries}`} className="fade-in">
              {offline
                ? `Try ${state.tries}, no answer`
                : state.server === "seen"
                  ? "7F3A: already sent"
                  : state.server === "working"
                    ? "7F3A: new, sending"
                    : "Server"}
            </span>
          </p>

          {/* Contacts */}
          <ul className="absolute inset-y-0 left-3/4 right-[calc(var(--unit)*0.36)]">
            {contacts.map(({ name, y }, index) => {
              const reached = state.reached > index;
              return (
                <li
                  key={name}
                  className={cn(
                    "absolute inset-x-0 flex -translate-y-1/2 items-center gap-[7%] rounded-2xl border p-[4.5%] pr-[8%] text-[clamp(0.8125rem,1.36vw,1.625rem)] font-medium tracking-[-0.015em] transition-[background-color,border-color,box-shadow] duration-500",
                    reached
                      ? "border-[#7a1fd0] bg-white shadow-[0_1.25rem_2rem_-1rem_rgba(122,31,208,0.45)]"
                      : "border-[#2b0a4d]/30 bg-[#fff4ec]/60",
                  )}
                  style={{ top: `${y}%` }}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "hidden aspect-square w-[21%] place-items-center rounded-full transition-colors duration-500 md:grid",
                      reached
                        ? "bg-[#7a1fd0] text-white"
                        : "bg-[#2b0a4d]/10 text-[#2b0a4d]/60",
                    )}
                  >
                    {name[0]}
                  </span>
                  {name}
                  <MessageSquareText
                    aria-hidden
                    strokeWidth={1.5}
                    className={cn(
                      "ml-auto h-[1.2em] w-[1.2em] shrink-0 text-[#7a1fd0] transition duration-500 ease-expo",
                      reached ? "scale-100 opacity-100" : "scale-50 opacity-0",
                    )}
                  />
                </li>
              );
            })}
          </ul>

          {hops.flatMap((hop) =>
            hop.kind === "text" ? (
              contacts.map(({ y }, index) => (
                <Text
                  key={`${hop.id}-${y}`}
                  path={offline ? arc(y) : wire(y)}
                  delay={index * 0.16}
                />
              ))
            ) : (
              <Packet key={hop.id} hop={hop} />
            ),
          )}
        </div>

        <p
          aria-live="off"
          className="flex min-h-[calc(var(--unit)*1.4)] items-center border-t border-ink px-[calc(var(--unit)*0.36)] py-4"
        >
          <span key={state.say} className="fade-in type-title !font-medium">
            {state.say}
          </span>
        </p>
      </div>
    </div>
  );
}

/** One contact's text message, on its way along a wire. */
function Text({ path, delay }: { path: string; delay: number }) {
  // The wire is drawn on a stretched 100 by 100 grid, so follow it in percent.
  const points = path.match(/-?[\d.]+/g)!.map(Number);
  const [x0, y0, x1, y1, x2, y2, x3, y3] = points as [
    number, number, number, number, number, number, number, number,
  ];
  const steps = Array.from({ length: 13 }, (_, i) => i / 12);
  const at = (a: number, b: number, c: number, d: number) =>
    steps.map((t) => {
      const u = 1 - t;
      return `${u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d}%`;
    });

  return (
    <motion.span
      aria-hidden
      className="absolute z-[1] grid h-[2.4em] w-[2.4em] place-items-center rounded-full bg-[#7a1fd0] text-[clamp(0.6875rem,0.95vw,1rem)] text-white"
      style={{ x: "-50%", y: "-50%" }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        left: at(x0, x1, x2, x3),
        top: at(y0, y1, y2, y3),
        opacity: [0, 1, 1, 0],
        scale: [0.5, 1, 1, 0.5],
      }}
      transition={{
        duration: 1,
        delay,
        ease: "easeInOut",
        opacity: { duration: 1, delay, times: [0, 0.12, 0.88, 1] },
        scale: { duration: 1, delay, times: [0, 0.12, 0.88, 1] },
      }}
    >
      <MessageSquareText className="h-[1.2em] w-[1.2em]" strokeWidth={1.75} />
    </motion.span>
  );
}

/** The alert or its reply, on its way. */
function Packet({ hop }: { hop: Hop }) {
  const back = hop.kind === "reply";
  const start = EDGE[hop.from][back ? 0 : 1];
  const end = EDGE[hop.to][back ? 1 : 0];
  const reach = start + (end - start) * (hop.lost ?? 1);
  const lost = hop.lost !== undefined;

  return (
    <motion.span
      aria-hidden
      className={cn(
        "absolute z-[1] whitespace-nowrap rounded-full px-[0.8em] py-[0.35em] text-[clamp(0.6875rem,0.95vw,1rem)] font-semibold",
        back ? "border border-[#2b0a4d] bg-white" : "bg-[#f5405b] text-white",
      )}
      style={{ x: "-50%", y: "-50%" }}
      initial={{ left: `${start}%`, top: "50%", opacity: 0, scale: 0.6 }}
      animate={{
        left: `${reach}%`,
        top: lost ? ["50%", "50%", "82%"] : "50%",
        opacity: [0, 1, 1, 0],
        scale: [0.6, 1, 1, 0.7],
        rotate: lost ? [0, 0, 28] : 0,
      }}
      transition={{
        left: { duration: lost ? 0.75 : 0.9, ease: "easeInOut" },
        top: { duration: 1.4, times: [0, 0.5, 1], ease: "easeIn" },
        rotate: { duration: 1.4, times: [0, 0.5, 1], ease: "easeIn" },
        opacity: { duration: lost ? 1.4 : 0.9, times: [0, 0.15, 0.8, 1] },
        scale: { duration: lost ? 1.4 : 0.9, times: [0, 0.15, 0.8, 1] },
      }}
    >
      {back ? "Got it" : "ID 7F3A"}
    </motion.span>
  );
}
