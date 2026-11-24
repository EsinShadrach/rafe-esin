import { DownloadCloud, SendHorizontal } from "lucide-react";
import type { Metadata } from "next";
import React from "react";
import { NavBar } from "~/components/nav-bar";
import { BrutalButton } from "~/components/ui/brutal-button";
import { PageHeader } from "~/components/ui/page-header";

export const metadata: Metadata = {
  title: "About — Shadrach Esin",
  description:
    "Shadrach Esin is a mobile and fullstack engineer building cross-platform apps with Flutter, and the web platforms and backends around them.",
};

// TODO: replace with your real numbers.
const stats = [
  { value: "—", label: "Years shipping" },
  { value: "—", label: "Apps in stores" },
  { value: "—", label: "Projects delivered" },
  { value: "—", label: "Users served" },
];

// TODO: fill in your actual history — one entry per role.
const experience: {
  role: string;
  company: string;
  period: string;
  description: string;
}[] = [];

export default function AboutPage() {
  return (
    <main className="container mx-auto">
      <NavBar />
      <PageHeader
        eyebrow="Mobile · Fullstack · Software Engineer"
        title="About"
        subtitle="I build cross-platform apps that don't just work — they wow."
      />

      <section className="grid mt-24 md:mt-36 lg:grid-cols-2 gap-0">
        <div className="p-8 border border-black md:p-12">
          <h2 className="text-4xl font-black uppercase md:text-5xl">
            Hey, I&apos;m Shadrach
          </h2>
          <div className="mt-8 space-y-6 text-lg leading-relaxed md:text-xl">
            <p>
              I&apos;m a software engineer who works across mobile and the web.
              Most of my time goes into Flutter — building cross-platform apps
              with smooth animations, offline support, and architecture that
              holds up as the product grows — and into the APIs and backends
              those apps lean on.
            </p>
            <p>
              I care about the seam where design meets engineering. A feature
              isn&apos;t done when it works; it&apos;s done when it feels
              obvious to the person using it and stays fast under real
              conditions.
            </p>
            {/* TODO: add a paragraph on where you're based, how you got here,
                and what you're looking for next. */}
          </div>
        </div>

        <div className="grid grid-cols-2 border border-black lg:border-l-0">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center p-8 text-center border border-black aspect-square"
            >
              <div className="text-5xl font-black md:text-7xl">
                {stat.value}
              </div>
              <div className="mt-3 text-sm font-bold tracking-widest uppercase opacity-60">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-24 md:mt-36">
        <h2 className="text-5xl font-black uppercase md:text-7xl">Experience</h2>
        <div className="mt-12 border border-black">
          {experience.length > 0 ? (
            experience.map((item, index) => (
              <div
                key={`${item.company}-${index}`}
                className="grid transition-colors duration-300 border-b border-black md:grid-cols-4 last:border-b-0 hover:bg-black hover:text-white group"
              >
                <div className="p-6 text-sm font-bold tracking-widest uppercase opacity-60 md:border-r border-black">
                  {item.period}
                </div>
                <div className="p-6 md:col-span-3">
                  <div className="text-2xl font-semibold md:text-3xl">
                    {item.role}
                  </div>
                  <div className="mt-1 text-sm font-bold tracking-widest uppercase opacity-60">
                    {item.company}
                  </div>
                  <p className="mt-4 leading-relaxed opacity-80">
                    {item.description}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-lg italic text-center opacity-60">
              Work history coming soon.
            </div>
          )}
        </div>
      </section>

      <section className="flex flex-col mt-24 mb-24 md:flex-row gap-0">
        <BrutalButton
          href="/resume.pdf"
          label="Download my resume"
          icon={DownloadCloud}
          external
          className="w-full md:w-1/3"
        />
        <BrutalButton
          href="/contact"
          label="Get in touch"
          icon={SendHorizontal}
          className="w-full md:w-1/3"
        />
      </section>
    </main>
  );
}
