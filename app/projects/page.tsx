import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { NavBar } from "~/components/nav-bar";
import { PageHeader } from "~/components/ui/page-header";
import { projects } from "~/lib/projects";

export const metadata: Metadata = {
  title: "Projects — Shadrach Esin",
  description:
    "Selected work by Shadrach Esin: cross-platform mobile apps, web platforms, and the backends behind them.",
};

export default function ProjectsPage() {
  return (
    <main className="container mx-auto">
      <NavBar />
      <PageHeader
        eyebrow="Selected Work"
        title="Projects"
        subtitle="Things I've designed, built, and shipped — end to end."
      />

      <section className="mt-24 md:mt-36">
        {projects.map((project, index) => (
          <article
            key={project.slug}
            className={`group mb-24 md:mb-36 ${
              index % 2 === 1 ? "lg:ml-auto lg:w-3/4" : "lg:w-3/4"
            }`}
          >
            <Link href={`/projects/${project.slug}`}>
              <div className="w-full overflow-hidden bg-black">
                <Image
                  src={project.image}
                  alt={project.title}
                  placeholder="blur"
                  className="hover:scale-[1.03] transition-all duration-300 w-full"
                />
              </div>

              <div className="relative p-6 py-4 overflow-hidden bg-white border border-t-0 border-black">
                <div className="absolute inset-0 bg-black -translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[0.22,1,0.36,1]" />
                <div className="relative z-10 group-hover:selection:bg-white group-hover:selection:text-black">
                  <h2 className="text-5xl font-bold lg:text-7xl transition-all duration-300 group-hover:text-white">
                    {project.title}
                  </h2>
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
                  <p className="max-w-2xl mt-4 text-base italic font-medium opacity-75 group-hover:text-white transition-colors duration-300">
                    {project.summary}
                  </p>
                </div>
              </div>
            </Link>
          </article>
        ))}
      </section>
    </main>
  );
}
