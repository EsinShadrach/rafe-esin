import { Globe, SmartphoneIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import React from "react";
import { NavBar } from "~/components/nav-bar";
import { BrutalButton } from "~/components/ui/brutal-button";
import { getProject, projects } from "~/lib/projects";

type Params = { params: { slug: string } };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const project = getProject(params.slug);
  if (!project) return { title: "Project not found — Shadrach Esin" };

  return {
    title: `${project.title} — Shadrach Esin`,
    description: project.summary,
    openGraph: {
      title: `${project.title} — Shadrach Esin`,
      description: project.summary,
      images: [{ url: project.image.src }],
    },
  };
}

export default function ProjectPage({ params }: Params) {
  const project = getProject(params.slug);
  if (!project) notFound();

  return (
    <main className="container mx-auto">
      <NavBar />

      <div className="pt-[7.5rem] md:pt-40">
        <div className="relative w-full py-16 md:py-24 bg-[rgb(249_249_249)]">
          <div className="absolute inset-x-0 top-0 h-px bg-black animate-width" />
          <div className="absolute inset-y-0 left-0 w-px h-full bg-black animate-height" />
          <div className="absolute inset-y-0 right-0 w-px h-full bg-black animate-height" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-black animate-width" />

          <div className="px-6 md:px-12">
            <div className="flex flex-wrap items-center text-sm font-bold tracking-widest uppercase gap-3 opacity-80">
              {project.tags.map((tag, index) => (
                <React.Fragment key={tag}>
                  {index > 0 ? (
                    <span className="w-1.5 h-1.5 bg-black rounded-full" />
                  ) : null}
                  <span>{tag}</span>
                </React.Fragment>
              ))}
            </div>
            <h1 className="mt-4 text-6xl font-black uppercase md:text-9xl">
              {project.title}
            </h1>
            <p className="max-w-2xl mt-6 text-xl italic font-medium opacity-75 md:text-2xl">
              {project.summary}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-12 overflow-hidden bg-black border border-black">
        <Image
          src={project.image}
          alt={project.title}
          placeholder="blur"
          className="w-full"
          priority
        />
      </div>

      <section className="grid mt-24 border border-black md:grid-cols-3">
        <Meta label="Role" value={project.role} />
        <Meta label="Year" value={project.year} />
        <Meta
          label="Platforms"
          value={project.platforms.join(" · ")}
          className="md:border-r-0"
        />
      </section>

      {project.stack.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-sm font-bold tracking-widest uppercase opacity-60">
            Stack
          </h2>
          <div className="flex flex-wrap mt-4 gap-2">
            {project.stack.map((item) => (
              <span
                key={item}
                className="px-4 py-2 text-sm font-semibold uppercase border border-black"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      <section className="max-w-3xl mt-24">
        {project.body.length > 0 ? (
          project.body.map((paragraph, index) => (
            <p key={index} className="mb-6 text-lg leading-relaxed md:text-xl">
              {paragraph}
            </p>
          ))
        ) : (
          <p className="text-lg italic leading-relaxed opacity-60 md:text-xl">
            A full write-up for this project is on the way.
          </p>
        )}
      </section>

      <section className="flex flex-col mt-24 mb-24 md:flex-row gap-0">
        {project.links.map((link) => (
          <BrutalButton
            key={link.href}
            href={link.href}
            label={link.label}
            icon={Globe}
            external
            className="w-full md:w-1/3"
          />
        ))}
        <BrutalButton
          href="/projects"
          label="All projects"
          icon={SmartphoneIcon}
          className="w-full md:w-1/3"
        />
      </section>
    </main>
  );
}

function Meta({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`p-6 border-b border-black md:border-b-0 md:border-r ${className}`}>
      <div className="text-sm font-bold tracking-widest uppercase opacity-60">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold">
        {value || <span className="opacity-40">—</span>}
      </div>
    </div>
  );
}
