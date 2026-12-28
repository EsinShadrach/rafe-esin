import React from "react";
import { WorkIcon } from "~/components/icons/work";
import { NavBar } from "~/components/nav-bar";
import { BoxLines } from "~/components/ui/box-lines";
import { DisplayHeading } from "~/components/ui/display-heading";
import { SplitLabel } from "~/components/ui/split-label";
import { share } from "~/lib/share";
import { WorkIndex } from "./_components/work-index";

export const metadata = share({
  title: "Projects — Shadrach Esin",
  description:
    "Work by Shadrach Esin: PuntrrAI, Pantech Dynamics, HerSafeSpace, Orbits and more. Mobile apps, web products and the systems behind them.",
  path: "/projects",
  picture: "projects",
});

export default function ProjectsPage() {
  return (
    <main className="container">
      <NavBar />

      <header className="pt-header">
        <div className="relative bg-paper/70 px-4 py-[calc(var(--unit)*1.05)] text-center">
          <BoxLines now />
          <SplitLabel left="Project" right="Index">
            <WorkIcon className="w-[calc(var(--unit)*0.66)]" />
          </SplitLabel>
          <DisplayHeading
            as="h1"
            text="Built and *shipped*"
            className="mt-[calc(var(--unit)*0.36)]"
          />
          <p className="type-intro mx-auto mt-[calc(var(--unit)*0.36)] max-w-[46ch]">
            Football, cloud, fintech, music, safety and news. On most of these I
            was a founding engineer, or wrote nearly all of the app.
          </p>
        </div>
      </header>

      <WorkIndex />
      <div className="mb-36" />
    </main>
  );
}
