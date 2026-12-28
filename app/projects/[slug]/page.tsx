import { ArrowRight, ArrowUpRight, FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import React from "react";
import { LiveCover } from "~/components/covers/live-cover";
import { Exhibit } from "~/components/exhibits";
import { NavBar } from "~/components/nav-bar";
import { BrutalButton } from "~/components/ui/brutal-button";
import { DisplayHeading } from "~/components/ui/display-heading";
import { InView } from "~/components/ui/in-view";
import { getProject, projects, type Project } from "~/lib/projects";
import { cn } from "~/lib/utils";
import { Phones } from "./_components/phones";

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

const PAD = "px-[calc(var(--unit)*0.36)]";
const GAP = "mt-[calc(var(--unit)*1.25)]";

export default function ProjectPage({ params }: Params) {
  const project = getProject(params.slug);
  if (!project) notFound();

  const next = projects[(projects.indexOf(project) + 1) % projects.length]!;
  // The last word of the name is the 3D one.
  const title = project.title.replace(/(\S+)$/, "*$1*");
  const facts = [
    { label: "Role", value: project.role },
    { label: "When", value: project.year },
    { label: "My part", value: project.share ?? "All of it" },
    { label: "Built with", value: project.stack.join(", ") },
  ];

  return (
    <main className="container">
      <NavBar back={{ href: "/projects", label: "All work" }} />

      <div className="pt-header">
        <div data-cover-area className="grid-b bg-ink">
          <div className="relative aspect-video overflow-hidden">
            <Image
              src={project.image}
              alt=""
              fill
              priority
              placeholder="blur"
              sizes="100vw"
              className="object-cover object-top"
            />
            <LiveCover slug={project.slug} />
          </div>
        </div>
      </div>

      <section className={GAP}>
        <Tab>{project.kind}</Tab>
        <div className="grid-b bg-paper">
          <DisplayHeading
            as="h1"
            text={title}
            className={cn(PAD, "py-[calc(var(--unit)*0.55)]")}
          />
        </div>
        <Halves
          left={
            <p className="text-[clamp(1.375rem,2.2vw,2.75rem)] leading-[1.25] tracking-[-0.025em] [text-wrap:balance]">
              {project.summary}
            </p>
          }
          body={project.body}
        />
        <dl className="grid grid-cols-2 md:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label} className={cn("grid-b bg-paper py-5", PAD)}>
              <dt className="text-sm text-[#6d6c68] md:text-base">
                {fact.label}
              </dt>
              <dd className="mt-1 text-[clamp(1rem,1.25vw,1.5rem)] font-semibold leading-snug tracking-[-0.015em]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
        {project.links.length ? (
          <div className="flex flex-col md:ml-[50%] md:flex-row">
            {project.links.map((link) => (
              <BrutalButton
                key={link.href}
                href={link.href}
                label={link.label}
                icon={ArrowUpRight}
                external
                className="md:w-1/2"
              />
            ))}
          </div>
        ) : null}
      </section>

      {project.problem ? (
        <section className={GAP}>
          <Tab>Try it</Tab>
          <Exhibit slug={project.slug} />
          <Halves
            left={<h2 className="type-name">{project.problem.title}</h2>}
            body={project.problem.body}
          />
        </section>
      ) : null}

      {project.phones ? (
        <section aria-label="Screens" className={GAP}>
          <Phones {...project.phones} />
        </section>
      ) : null}
      {project.screens ? <Screens {...project.screens} /> : null}

      {project.builds ? (
        <section className={GAP}>
          <Tab as="h2">Also built</Tab>
          <ul className="grid sm:grid-cols-2 md:grid-cols-4">
            {project.builds.map((build) => (
              <li
                key={build.title}
                className={cn(
                  "grid-b bg-paper pb-[calc(var(--unit)*0.55)] pt-[calc(var(--unit)*0.42)]",
                  PAD,
                )}
              >
                <h3 className="text-[clamp(1.25rem,1.63vw,2rem)] font-[650] leading-[1.15] tracking-[-0.025em] [text-wrap:balance]">
                  {build.title}
                </h3>
                <p className="type-body mt-3">{build.text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <NextProject project={next} />
      <div className="mb-36" />
    </main>
  );
}

/** One column wide, sitting on top of whatever it names. */
function Tab({
  as: As = "p",
  children,
}: {
  as?: "p" | "h2";
  children: React.ReactNode;
}) {
  return (
    <As
      className={cn(
        "grid-b flex h-[calc(var(--unit)*0.75)] w-col items-center bg-paper text-[clamp(1rem,1.2vw,1.375rem)] font-medium",
        PAD,
      )}
    >
      {children}
    </As>
  );
}

function Halves({ left, body }: { left: React.ReactNode; body: string[] }) {
  const cell = cn("grid-b bg-paper py-[calc(var(--unit)*0.5)]", PAD);
  return (
    <div className="grid md:grid-cols-2">
      <div className={cell}>{left}</div>
      <div className={cn(cell, "type-body space-y-4")}>
        {body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}

function Screens({ tint, shots }: NonNullable<Project["screens"]>) {
  const [first, ...rest] = shots;
  if (!first) return null;
  return (
    <section aria-label="Screens" className={GAP}>
      <InView className="grid-b bg-ink">
        <Image
          src={first.src}
          alt={first.alt}
          placeholder="blur"
          sizes="100vw"
          className="wipe h-auto w-full"
        />
      </InView>
      <div className="mt-7 grid gap-y-7 md:grid-cols-2 md:gap-y-0">
        {rest.map((shot) => (
          <div
            key={shot.alt}
            className="grid-b grid aspect-[4/3] place-items-center"
            style={{ background: tint }}
          >
            <Image
              src={shot.src}
              alt={shot.alt}
              sizes="(min-width: 768px) 40vw, 80vw"
              className="h-auto max-h-[78%] w-auto max-w-[80%] rounded-xl shadow-[0_2rem_4rem_-1.5rem_rgba(15,20,60,0.45)]"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

function NextProject({ project }: { project: Project }) {
  return (
    <section className="mt-[calc(var(--unit)*1.75)]">
      <Tab as="h2">Next project</Tab>
      <Link
        href={`/projects/${project.slug}`}
        className="group grid md:grid-cols-2"
      >
        <div
          className={cn(
            "grid-b flex flex-col justify-between gap-[calc(var(--unit)*0.8)] bg-paper py-[calc(var(--unit)*0.5)] transition-colors duration-300 group-hover:bg-ink group-hover:text-paper group-focus-visible:bg-ink group-focus-visible:text-paper",
            PAD,
          )}
        >
          <span className="type-intro max-w-[34ch] !leading-[1.35]">
            {project.summary}
          </span>
          <span className="flex items-end justify-between gap-6">
            <span className="type-name">{project.title}</span>
            <ArrowRight
              aria-hidden
              strokeWidth={1.25}
              className="h-[calc(var(--unit)*0.7)] w-[calc(var(--unit)*0.7)] shrink-0 transition-transform duration-500 ease-expo group-hover:translate-x-2"
            />
          </span>
        </div>
        <div className="grid-b bg-ink">
          <div className="relative aspect-video transition-[clip-path] duration-300 ease-expo [clip-path:inset(0_round_0px)] group-hover:[clip-path:inset(8px_round_8px)] group-focus-visible:[clip-path:inset(8px_round_8px)]">
            <Image
              src={project.image}
              alt=""
              fill
              placeholder="blur"
              sizes="50vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </Link>
      <BrutalButton
        href="/projects"
        label="All work"
        icon={FolderOpen}
        className="md:ml-[50%] md:w-1/4"
      />
    </section>
  );
}
