import { Sparkles } from "lucide-react";
import React from "react";
import { CrossPlatformIcon } from "~/components/icons/cross_platform";
import { BoxLines } from "~/components/ui/box-lines";
import { BrutalButton } from "~/components/ui/brutal-button";
import { DisplayHeading } from "~/components/ui/display-heading";
import { PeekLink } from "~/components/ui/peek-link";
import { SplitLabel } from "~/components/ui/split-label";
import anda from "~/public/projects/covers/anda.webp";
import pantech from "~/public/projects/covers/pantech.jpg";
import puntrr from "~/public/projects/covers/puntrr.jpg";

export function HeroSection() {
  return (
    <section className="pt-header">
      {/* Translucent, so the grid lines carry on faintly through the box. */}
      <div className="relative bg-paper/70 px-4 py-[calc(var(--unit)*1.05)] text-center">
        <BoxLines now />

        <SplitLabel left="Founding engineer" right="Mobile, web & cloud">
          <CrossPlatformIcon className="w-[calc(var(--unit)*0.66)]" />
        </SplitLabel>

        <DisplayHeading
          as="h1"
          text="I build cross-platform apps that don't just work, they *wow*"
          className="mx-auto mt-[calc(var(--unit)*0.36)] max-w-[15.5em] [font-size:clamp(2.1rem,4.97vw,6rem)]"
        />

        <p className="type-intro mx-auto mt-[calc(var(--unit)*0.36)] max-w-[50ch]">
          I&apos;m Shadrach Rafe Esin, and I&apos;ve put live football in{" "}
          <PeekLink href="/projects/puntrr" image={puntrr}>
            180K+ pockets
          </PeekLink>
          , built the{" "}
          <PeekLink href="/projects/pantech" image={pantech}>
            control room
          </PeekLink>{" "}
          for an African cloud, and got{" "}
          <PeekLink href="/projects/anda" image={anda}>
            movie night
          </PeekLink>{" "}
          playing in sync for friends in different rooms.
        </p>
      </div>

      <BrutalButton
        href="/projects"
        label="View my work"
        icon={Sparkles}
        className="md:ml-[25%] md:w-1/4"
      />
    </section>
  );
}
