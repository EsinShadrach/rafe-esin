import { Home, Layers } from "lucide-react";
import type { Metadata } from "next";
import React from "react";
import { NavBar } from "~/components/nav-bar";
import { BrutalButton } from "~/components/ui/brutal-button";

export const metadata: Metadata = {
  title: "404 — Shadrach Esin",
  description: "This page doesn't exist.",
};

export default function NotFound() {
  return (
    <main className="container mx-auto">
      <NavBar />

      <div className="pt-[7.5rem] md:pt-40">
        <div className="relative flex flex-col items-center justify-center w-full py-24 text-center bg-[rgb(249_249_249)] min-h-[35rem]">
          <div className="absolute inset-x-0 top-0 h-px bg-black animate-width" />
          <div className="absolute inset-y-0 left-0 w-px h-full bg-black animate-height" />
          <div className="absolute inset-y-0 right-0 w-px h-full bg-black animate-height" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-black animate-width" />

          <div className="px-6">
            <div className="text-8xl font-black md:text-[12rem] leading-none">
              404
            </div>
            <h1 className="mt-6 text-3xl font-black uppercase md:text-5xl">
              This page doesn&apos;t exist
            </h1>
            <p className="max-w-lg mx-auto mt-4 text-lg italic opacity-75 md:text-xl">
              Wrong turn. The good stuff is one click away.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col mt-12 mb-24 md:flex-row gap-0">
        <BrutalButton
          href="/"
          label="Back home"
          icon={Home}
          className="w-full md:w-1/3"
        />
        <BrutalButton
          href="/projects"
          label="See my projects"
          icon={Layers}
          className="w-full md:w-1/3"
        />
      </div>
    </main>
  );
}
