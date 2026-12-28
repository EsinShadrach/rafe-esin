"use client";
import {
  ArrowRight,
  Check,
  Copy,
  Mail,
  RotateCcw,
  SendHorizontal,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { BrutalFace } from "~/components/ui/brutal-button";
import { projects } from "~/lib/projects";
import { cn } from "~/lib/utils";
import { compose, EMAIL, type Letter, topics } from "./letter";
import { Postmark, Stamp } from "./stamp";
import { useCopy } from "./use-copy";

const PAD = "px-[calc(var(--unit)*0.36)]";

/** Written, stamped, turned over, and turned back if you want it again. */
type Phase = "writing" | "posting" | "posted" | "returning";

/**
 * A postcard to me. The message is a letter with blanks in it; sending it opens
 * the visitor's own email with everything filled in, so nothing is stored.
 */
export function Postcard() {
  const [letter, setLetter] = useState<Letter>({
    topic: "role",
    name: "",
    company: "",
    role: "",
    building: "",
    more: "",
  });
  const [stamp, setStamp] = useState(0);
  const [phase, setPhase] = useState<Phase>("writing");
  const [when, setWhen] = useState<Date | null>(null);
  const [via, setVia] = useState<"mail" | "gmail">("mail");
  const reduceMotion = useReducedMotion();
  const [copiedEmail, copyEmail] = useCopy();
  const [copiedLetter, copyLetter] = useCopy();
  const back = useRef<HTMLHeadingElement>(null);
  const send = useRef<HTMLAnchorElement>(null);
  const sent = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const { subject, body, mail, gmail } = compose(letter);
  const turned = phase === "posting" || phase === "posted";
  const project = projects[stamp]!;
  const hint = topics.find((t) => t.topic === letter.topic)!.hint;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (phase === "posted") {
      sent.current = true;
      back.current?.focus({ preventScroll: true });
      // On a phone the card is taller than the screen.
      back.current?.scrollIntoView({ block: "nearest" });
    }
    if (phase === "writing" && sent.current) {
      sent.current = false;
      send.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  const field = (key: Exclude<keyof Letter, "topic">) => ({
    value: letter[key],
    onChange: (value: string) => setLetter((now) => ({ ...now, [key]: value })),
  });

  const post = (by: "mail" | "gmail") => {
    setVia(by);
    setWhen(new Date());
    // With reduced motion there's no turn to wait for.
    setPhase(reduceMotion ? "posted" : "posting");
  };

  const sendByMail = (event: React.MouseEvent) => {
    event.preventDefault();
    if (phase !== "writing") return;
    post("mail");
    // Long enough to see the postmark land before the mail app covers it.
    timer.current = setTimeout(
      () => {
        window.location.href = mail;
      },
      reduceMotion ? 0 : 850,
    );
  };

  return (
    <div>
      <fieldset className="grid grid-cols-2 md:grid-cols-4">
        <legend className="sr-only">What&apos;s it about?</legend>
        <span
          aria-hidden
          className={cn("grid-b type-label flex h-unit items-center bg-paper", PAD)}
        >
          It&apos;s about
        </span>
        {topics.map(({ topic, label }) => (
          <label
            key={topic}
            className={cn(
              "grid-b flex h-unit cursor-pointer items-center justify-between text-[clamp(1rem,1.36vw,1.5rem)] font-medium leading-tight tracking-[-0.015em] transition-colors duration-300 [&:has(:focus-visible)]:z-10 [&:has(:focus-visible)]:outline [&:has(:focus-visible)]:outline-[3px] [&:has(:focus-visible)]:outline-offset-[3px]",
              PAD,
              letter.topic === topic
                ? "bg-ink text-paper"
                : "bg-paper hover:bg-[#e9e9e7]",
            )}
          >
            <input
              type="radio"
              name="topic"
              value={topic}
              checked={letter.topic === topic}
              onChange={() => setLetter((now) => ({ ...now, topic }))}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>

      <div
        className={cn(
          "relative",
          phase !== "writing" && "[perspective:2600px]",
        )}
      >
        <motion.div
          initial={false}
          animate={{ rotateX: turned && !reduceMotion ? 180 : 0 }}
          transition={{
            duration: reduceMotion ? 0 : 1.05,
            // The postmark gets its moment first.
            delay: phase === "posting" && !reduceMotion ? 0.7 : 0,
            ease: [0.77, 0, 0.175, 1],
          }}
          onAnimationComplete={() =>
            setPhase((now) =>
              now === "posting"
                ? "posted"
                : now === "returning"
                  ? "writing"
                  : now,
            )
          }
          className={cn(
            "relative",
            phase !== "writing" && "[transform-style:preserve-3d]",
          )}
        >
          <div
            className={cn(
              "grid bg-paper md:grid-cols-2",
              phase !== "writing" && "[backface-visibility:hidden]",
              phase === "posted" && "invisible",
            )}
          >
            <div
              className={cn(
                "grid-b flex flex-col py-[calc(var(--unit)*0.42)]",
                PAD,
              )}
            >
              <p className="text-[clamp(1.375rem,2.18vw,2.75rem)] font-semibold leading-[1.75] tracking-[-0.025em]">
                Hi Shadrach,
                <br />
                I&apos;m{" "}
                <Blank label="Your name" hint="your name" auto="name" {...field("name")} />{" "}
                from{" "}
                <Blank
                  label="Your company"
                  hint="your company"
                  auto="organization"
                  {...field("company")}
                />
                .
                {letter.topic === "role" ? (
                  <>
                    {" "}
                    The role is{" "}
                    <Blank label="The role" hint="mobile engineer" {...field("role")} />.
                  </>
                ) : null}
                {letter.topic === "build" ? (
                  <>
                    {" "}
                    I&apos;m building{" "}
                    <Blank
                      label="What you're building"
                      hint="a music app"
                      {...field("building")}
                    />
                    .
                  </>
                ) : null}
              </p>
              <Lines label="Your message" hint={hint} {...field("more")} />
              <p className="pt-[calc(var(--unit)*0.36)] text-[clamp(0.875rem,0.96vw,1.0625rem)] leading-snug text-[#5c5b57]">
                This opens in your own email, so you can read it over first.
                Nothing is saved here.
              </p>
            </div>

            <div className="flex flex-col">
              <div
                className={cn(
                  "grid-b flex flex-1 flex-col justify-between gap-10 py-[calc(var(--unit)*0.42)]",
                  PAD,
                )}
              >
                <div className="flex items-start justify-end gap-6">
                  <p
                    aria-hidden
                    className="type-label mr-auto hidden max-w-[9em] pt-2 leading-[1.5] md:block"
                  >
                    Pick a stamp
                    <span className="mt-1 block font-medium normal-case tracking-normal text-[#5c5b57]">
                      {stamp + 1} of {projects.length}, all things I&apos;ve built
                    </span>
                  </p>
                  <span className="relative">
                    <button
                      type="button"
                      onClick={() => setStamp((stamp + 1) % projects.length)}
                      aria-label={`Change the stamp. This one is ${project.title}, ${stamp + 1} of ${projects.length}.`}
                      className="group block"
                    >
                      <span className="block transition-transform duration-500 ease-expo group-hover:-rotate-3 group-hover:scale-[1.04]">
                        <Stamp project={project} />
                      </span>
                    </button>
                    {when && phase !== "writing" ? <Postmark when={when} /> : null}
                  </span>
                </div>
                <address className="not-italic text-[clamp(1.125rem,1.63vw,1.875rem)] font-medium tracking-[-0.015em]">
                  <Ruled>Shadrach Rafe Esin</Ruled>
                  <Ruled>
                    <button
                      type="button"
                      onClick={() => void copyEmail(EMAIL)}
                      aria-label={copiedEmail ? "Email copied" : `Copy ${EMAIL}`}
                      className="group flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="underline decoration-1 underline-offset-[0.24em] group-hover:decoration-[3px]">
                        {EMAIL}
                      </span>
                      <span className="flex items-center gap-2 text-[0.72em] text-[#5c5b57] group-hover:text-ink">
                        {copiedEmail ? "Copied" : "Copy"}
                        {copiedEmail ? (
                          <Check aria-hidden className="h-[1.1em] w-[1.1em]" />
                        ) : (
                          <Copy aria-hidden className="h-[1.1em] w-[1.1em]" />
                        )}
                      </span>
                    </button>
                  </Ruled>
                  <Ruled>Nigeria</Ruled>
                </address>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2">
                <a
                  ref={send}
                  href={mail}
                  onClick={sendByMail}
                  className="relative block hover:z-10"
                >
                  <BrutalFace label="Send it" icon={SendHorizontal} />
                </a>
                <a
                  href={gmail}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => post("gmail")}
                  className="relative block hover:z-10"
                >
                  <BrutalFace label="Use Gmail" icon={Mail} />
                </a>
              </div>
            </div>
          </div>

          {phase === "writing" ? null : (
            <div
              className={cn(
                "grid-b grid-b-dark absolute inset-0 flex flex-col justify-between bg-ink text-paper",
                !reduceMotion &&
                  "[backface-visibility:hidden] [transform:rotateX(180deg)]",
              )}
            >
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <h2
                  ref={back}
                  tabIndex={-1}
                  className="type-display scroll-mt-[calc(var(--top)+var(--unit)*1.5)] focus-visible:outline-none [font-size:clamp(2.6rem,7.6vw,9rem)]"
                >
                  Now hit send
                </h2>
                <p className="type-intro mt-[calc(var(--unit)*0.4)] max-w-[34ch]">
                  {via === "gmail"
                    ? "Your letter is written out in Gmail, in a new tab."
                    : "Your letter is written out in your email app. If nothing opened, use one of these."}
                </p>
              </div>
              <div className="grid md:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setPhase(reduceMotion ? "writing" : "returning")}
                  className="relative block text-left hover:z-10 md:col-start-1"
                >
                  <BrutalFace dark label="Turn it back" icon={RotateCcw} />
                </button>
                <button
                  type="button"
                  onClick={() => void copyLetter(`${subject}\n\n${body}`)}
                  className="relative block text-left hover:z-10 md:col-start-3"
                >
                  <BrutalFace
                    dark
                    label={copiedLetter ? "Copied" : "Copy the letter"}
                    icon={copiedLetter ? Check : Copy}
                  />
                </button>
                <a
                  href={gmail}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative block hover:z-10"
                >
                  <BrutalFace dark label="Open Gmail" icon={ArrowRight} />
                </a>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

type FieldProps = {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
};

/** A blank in a sentence, as wide as what's in it. */
function Blank({ label, hint, value, onChange, auto }: FieldProps & { auto?: string }) {
  return (
    <span className="relative inline-grid max-w-full align-baseline leading-[1.25]">
      <span
        aria-hidden
        className="invisible col-start-1 row-start-1 overflow-hidden whitespace-pre px-[0.18em]"
      >
        {value || hint}
      </span>
      <input
        aria-label={label}
        placeholder={hint}
        value={value}
        maxLength={80}
        size={1}
        autoComplete={auto ?? "off"}
        onChange={(event) => onChange(event.target.value)}
        className="col-start-1 row-start-1 w-full min-w-0 rounded-none border-b-2 border-ink bg-transparent px-[0.18em] tracking-[inherit] focus-visible:outline-none transition-colors duration-200 placeholder:text-[#73726d] hover:bg-[#e9e9e7] focus:bg-ink focus:text-paper focus:placeholder:text-[#a3a29d]"
      />
    </span>
  );
}

/** Room for the rest, growing with it. */
function Lines({ label, hint, value, onChange }: FieldProps) {
  const text =
    "col-start-1 row-start-1 w-full whitespace-pre-wrap break-words p-0 text-[clamp(1.125rem,1.63vw,1.875rem)] font-medium leading-[2em] tracking-[-0.015em]";
  return (
    <div className="mt-[calc(var(--unit)*0.2)] grid flex-1">
      <span aria-hidden className={cn("invisible", text)}>
        {value || hint}{" "}
      </span>
      <textarea
        aria-label={label}
        placeholder={hint}
        value={value}
        rows={2}
        maxLength={1000}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          text,
          // Ruled like the back of a postcard, one rule under each line.
          "min-h-[10em] resize-none overflow-hidden rounded-none border-0 bg-transparent bg-[linear-gradient(transparent_calc(2em-1px),#cfcec9_0)] bg-[length:100%_2em] focus-visible:outline-none transition-colors duration-200 placeholder:text-[#73726d] focus:bg-[linear-gradient(transparent_calc(2em-1px),#0f0f0f_0)]",
        )}
      />
    </div>
  );
}

function Ruled({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-[calc(var(--unit)*0.72)] items-center border-b border-ink">
      {children}
    </span>
  );
}
