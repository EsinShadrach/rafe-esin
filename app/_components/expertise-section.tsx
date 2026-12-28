import { ArrowRight, UserRound } from "lucide-react";
import React from "react";
import {
  MobileIcon,
  RealtimeIcon,
  ToolsIcon,
  WebIcon,
} from "~/components/icons/expertise";
import { BrutalButton } from "~/components/ui/brutal-button";
import { ScrollDrift } from "~/components/ui/scroll-drift";
import { RestOffScreen } from "~/components/ui/rest-off-screen";
import { SectionHeading } from "~/components/ui/section-heading";

const skills = [
  {
    name: "Mobile apps",
    description:
      "Flutter and Swift. 300+ builds of a live sports app, right down to the Dynamic Island.",
    icon: MobileIcon,
    drop: 0,
    drift: 0.5,
  },
  {
    name: "Web products",
    description:
      "Next.js and TypeScript. A cloud console that runs servers, clusters, storage and billing.",
    icon: WebIcon,
    drop: 1.2,
    drift: 1.1,
  },
  {
    name: "Real-time systems",
    description:
      "Go and WebSockets. Films that stay in sync, and a shooter's server ticking 60 times a second.",
    icon: RealtimeIcon,
    drop: 0.65,
    drift: 0.75,
  },
  {
    name: "Developer tools",
    description:
      "A Go CLI, SDKs on npm, and a panel that shows every fetch a Next.js server makes.",
    icon: ToolsIcon,
    drop: 0,
    drift: 1.3,
  },
];

export default function ExpertiseSection() {
  return (
    <RestOffScreen className="mt-[calc(var(--unit)*2)]">
      <div className="flex flex-wrap items-start justify-between gap-y-10">
        <SectionHeading
          title="*Expertise*"
          subtitle="Four kinds of hard problem I keep saying yes to."
        />
        <BrutalButton
          href="/about"
          label="More about me"
          icon={UserRound}
          className="w-full md:w-col"
        />
      </div>

      {/* Uneven on purpose. The cards settle at different speeds as you
          scroll, but their edges never leave the grid lines. */}
      <ul className="mt-unit grid grid-cols-2 md:grid-cols-4 md:pb-[calc(var(--unit)*1.2)]">
        {skills.map((skill) => (
          <li key={skill.name}>
            <ScrollDrift drop={skill.drop} drift={skill.drift}>
              {/* This box stays put and takes the hover. Only what's inside
                  rises, so a tile can't lift itself off the cursor. */}
              <div className="group h-full">
                <div className="grid-b relative h-full min-h-[calc(var(--unit)*4.6)] bg-paper transition-transform duration-500 ease-expo group-hover:-translate-y-[calc(var(--unit)*0.4)]">
                  {/* Ink panel, inset from the outline by a sliver of paper. */}
                  <div className="absolute inset-2 rounded-md bg-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="relative flex h-full min-h-[inherit] flex-col justify-between gap-6 overflow-hidden p-[calc(var(--unit)*0.36)] transition-colors duration-300 [--icon-fill:var(--paper)] group-hover:text-paper group-hover:[--icon-fill:var(--ink)]">
                    <div className="flex items-center">
                      <ArrowRight
                        aria-hidden
                        strokeWidth={1.1}
                        className="absolute h-10 w-10 -translate-x-20 transition-transform duration-500 ease-expo group-hover:translate-x-0"
                      />
                      <div className="h-[calc(var(--unit)*0.8)] w-[calc(var(--unit)*0.8)] transition-transform duration-500 ease-expo group-hover:translate-x-[3.75rem]">
                        <skill.icon />
                      </div>
                    </div>

                    {/* As tall as the description, with the name sitting on
                        top. Shifted down by exactly its own height, it leaves
                        just the name showing; hovering slides it back up.
                        Without a hover to give, the description always shows. */}
                    <div className="relative transition-transform duration-500 ease-expo group-hover:translate-y-0 [@media(hover:hover)]:translate-y-full">
                      <h3 className="inset-x-0 bottom-full text-[clamp(1.25rem,1.85vw,2.125rem)] font-medium leading-tight tracking-[-0.025em] [@media(hover:hover)]:absolute">
                        {skill.name}
                      </h3>
                      <p className="pt-3 text-[clamp(0.9375rem,1.1vw,1.25rem)] leading-snug transition-opacity duration-300 group-hover:opacity-100 [@media(hover:hover)]:opacity-0">
                        {skill.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollDrift>
          </li>
        ))}
      </ul>
    </RestOffScreen>
  );
}
