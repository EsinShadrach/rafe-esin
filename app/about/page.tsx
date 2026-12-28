import { SendHorizontal, UserRound } from "lucide-react";
import React from "react";
import { CommitsIcon } from "~/components/icons/commits";
import { NavBar } from "~/components/nav-bar";
import { ResumeButton } from "~/components/resume-button";
import { BoxLines } from "~/components/ui/box-lines";
import { BrutalButton } from "~/components/ui/brutal-button";
import { CornerCells } from "~/components/ui/corner-cells";
import { DisplayHeading } from "~/components/ui/display-heading";
import { SectionHeading } from "~/components/ui/section-heading";
import { SplitLabel } from "~/components/ui/split-label";
import { share } from "~/lib/share";
import { CommitField } from "./_components/commit-field";
import { OnRepeat } from "./_components/on-repeat";
import { WorkHistory } from "./_components/work-history";

export const metadata = share({
  title: "About — Shadrach Esin",
  description:
    "Shadrach Rafe Esin is a software engineer at PuntrrAI and Pantech Dynamics, building mobile apps, web products and the systems behind them.",
  path: "/about",
  picture: "about",
});

const PAD = "p-[calc(var(--unit)*0.36)] md:p-[calc(var(--unit)*0.5)]";

export default function AboutPage() {
  return (
    <main className="container">
      <NavBar />

      <header className="pt-header">
        <div className="relative bg-paper/70 px-4 py-[calc(var(--unit)*1.05)] text-center">
          <BoxLines now />
          <SplitLabel left="Shipping" right="Since 2020">
            <CommitsIcon className="w-[calc(var(--unit)*0.8)]" />
          </SplitLabel>
          <DisplayHeading
            as="h1"
            text="I join early and build *most* of it"
            className="mx-auto mt-[calc(var(--unit)*0.36)] max-w-[12em] [font-size:clamp(2.1rem,4.97vw,6rem)]"
          />
          <p className="type-intro mx-auto mt-[calc(var(--unit)*0.36)] max-w-[48ch]">
            Founding engineer at a sports app and a cloud platform. Here&apos;s
            my GitHub since 2022, one dot per contribution.
          </p>
        </div>
      </header>

      <CommitField />

      <section className="mt-[calc(var(--unit)*2)] grid grid-cols-1 md:grid-cols-2 md:grid-rows-[auto_1fr]">
        <div>
          <div className={`grid-b bg-paper ${PAD}`}>
            <h2 className="type-title [text-wrap:balance]">
              I&apos;m Shadrach Rafe Esin, a software engineer who works across
              mobile, web and the servers behind them.
            </h2>
          </div>
        </div>
        <div className="mt-unit md:sticky md:top-[calc(var(--unit)*1.5)] md:row-span-2 md:mt-[calc(var(--unit)*1.5)] md:self-start">
          <CornerCells icon={UserRound} className="ml-auto" />
          <div className={`grid-b type-body space-y-5 bg-paper ${PAD}`}>
            <p>
              I started in 2020 as the only frontend engineer at MagicPitch,
              moved into mobile with AfroCharts, and now I&apos;m a founding
              engineer at PuntrrAI and Pantech Dynamics.
            </p>
            <p>
              On a small team there&apos;s nobody to hand things to, so I
              don&apos;t. I&apos;ve taken a goal from the server to a lock
              screen in Swift, and a virtual machine from a form in the browser
              to a line in the terminal.
            </p>
            <p>
              On my own time I built Anda, which keeps a film in sync across
              rooms, and a 3D shooter that runs in the browser.
            </p>
            <p>
              I&apos;m also finishing a computer science degree at the
              University of Nigeria, Nsukka, and looking for a full-time role.
            </p>
          </div>
          <div className="grid md:grid-cols-2">
            <ResumeButton />
            <BrutalButton
              href="/contact"
              label="Get in touch"
              icon={SendHorizontal}
            />
          </div>
        </div>
        <OnRepeat className="mt-unit md:col-start-1 md:row-start-2" />
      </section>

      <section className="mb-36 mt-[calc(var(--unit)*2)]">
        <SectionHeading
          title="Where I've *worked*"
          subtitle="Two startups as a founding engineer, a music app and an AI tool."
        />
        <div className="mt-unit">
          <WorkHistory />
        </div>
      </section>
    </main>
  );
}
