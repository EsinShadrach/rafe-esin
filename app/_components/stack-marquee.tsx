import { SparkleIcon } from "lucide-react";
import React from "react";

// TODO: tune this to what you actually reach for — order doesn't matter.
const stack = [
  "Flutter",
  "Dart",
  "TypeScript",
  "React",
  "Next.js",
  "Tailwind CSS",
  "Appwrite",
  "Motion",
];

// Each track alternates solid / outlined words. Both copies must be identical
// for the -50% loop to be seamless.
function Track({ hidden }: { hidden?: boolean }) {
  return (
    <div className="flex items-center shrink-0" aria-hidden={hidden}>
      {stack.map((tool, index) => (
        <React.Fragment key={tool}>
          <span
            className={`px-8 text-5xl font-black uppercase whitespace-nowrap md:text-7xl ${
              index % 2 === 1
                ? "text-black [-webkit-text-stroke:1px_white]"
                : ""
            }`}
          >
            {tool}
          </span>
          <SparkleIcon className="w-8 h-8 shrink-0" strokeWidth={1} />
        </React.Fragment>
      ))}
    </div>
  );
}

/** Black band of tools, scrolling forever. Pauses on hover. */
export function StackMarquee() {
  return (
    <section className="mt-36 text-white bg-black border border-black">
      <div className="flex items-center justify-between px-6 py-4 text-sm font-bold tracking-widest uppercase border-b border-white/20">
        <span>Tools of the trade</span>
        <span className="opacity-60">Stack</span>
      </div>

      <div className="flex py-10 overflow-hidden group">
        {/* Two copies so the -50% loop is seamless */}
        <div className="flex animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          <Track />
          <Track hidden />
        </div>
      </div>
    </section>
  );
}
