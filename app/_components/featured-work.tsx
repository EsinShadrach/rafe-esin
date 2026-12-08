"use client";
import { ArrowRight, FolderOpen, Globe, SmartphoneIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { BrutalButton } from "~/components/ui/brutal-button";
import { SectionHeading } from "~/components/ui/section-heading";
import { TextGenerateEffect } from "~/components/ui/text-generate";
import { cn } from "~/lib/utils";
import { featuredProjects, type Platform } from "~/lib/projects";

/**
 * Staggered collage: big card left, then two half-width cards pulled up into
 * the empty space beside it. Negative margins (not translates) so the section
 * doesn't leave dead space below the last card.
 */
const layouts = [
  {
    article: "lg:w-3/4",
    caption: "lg:w-2/3",
    platforms: "lg:w-1/3",
  },
  {
    article: "lg:w-1/2 lg:-mt-48 lg:ml-auto",
    caption: "",
    platforms: "w-1/2 max-lg:mx-auto lg:ml-auto",
  },
  {
    article: "lg:w-1/2 lg:-mt-48",
    caption: "",
    platforms: "lg:w-1/2",
  },
];

const platformIcons: Record<Platform, React.ReactNode> = {
  Web: <Globe className="group-hover/tile:animate-bounce" />,
  Mobile: <SmartphoneIcon className="group-hover/tile:animate-bounce" />,
};

export function FeaturedWork() {
  // The collage is designed for three cards.
  const items = featuredProjects.slice(0, layouts.length);

  return (
    <section className="mt-36">
      <SectionHeading
        title="Selected Work"
        subtitle="A few things I've designed, built, and shipped — end to end."
      />

      <div className="mt-24">
        {items.map((project, index) => {
          const layout = layouts[index];
          return (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className={cn("block group max-lg:mb-16", layout.article)}
            >
              <div className="w-full overflow-hidden bg-black">
                <Image
                  src={project.image}
                  alt={project.title}
                  placeholder="blur"
                  className="group-hover:scale-[1.03] transition-all duration-300 w-full"
                />
              </div>

              <div
                className={cn(
                  "relative p-6 py-4 overflow-hidden bg-white border border-t-0 border-black",
                  layout.caption,
                )}
              >
                <div className="absolute inset-0 bg-black -translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[0.22,1,0.36,1]" />
                <div className="relative z-10 group-hover:selection:bg-white group-hover:selection:text-black">
                  <TextGenerateEffect
                    words={project.title}
                    className="text-5xl font-bold lg:text-7xl transition-all duration-300 group-hover:text-white"
                  />
                  <div className="flex flex-wrap items-center mt-2 text-sm font-bold tracking-widest uppercase gap-3 opacity-80 group-hover:text-white transition-colors duration-300">
                    {project.tags.map((tag, tagIndex) => (
                      <React.Fragment key={tag}>
                        {tagIndex > 0 ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-black group-hover:bg-white transition-colors duration-300" />
                        ) : null}
                        <span>{tag}</span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              <div className={cn("flex bg-white", layout.platforms)}>
                {project.platforms.map((platform, platformIndex) => (
                  <div key={platform} className="w-full bg-black">
                    <div
                      className={cn(
                        "px-0 py-6 overflow-hidden bg-white border border-black hover:-translate-y-3 border-t-transparent group/tile transition-all duration-300 hover:translate-x-3 hover:border-t-black",
                        platformIndex > 0 && "border-l-0 hover:border-l",
                      )}
                    >
                      <div className="flex px-6 text-lg font-semibold gap-1">
                        <ArrowRight className="-translate-x-12 transition-all duration-300 group-hover/tile:translate-x-0" />
                        <div className="group-hover/tile:translate-x-2 transition-all duration-300 group-hover/tile:scale-105 whitespace-nowrap">
                          {platform}
                        </div>
                        <div className="ml-auto">{platformIcons[platform]}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Link>
          );
        })}
      </div>

      <div className="flex mt-16 lg:mt-24">
        <div className="hidden w-full lg:block" />
        <div className="hidden w-full lg:block" />
        <BrutalButton
          href="/projects"
          label="View all projects"
          icon={FolderOpen}
          className="w-full"
        />
        <div className="hidden w-full lg:block" />
      </div>
    </section>
  );
}
