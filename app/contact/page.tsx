import { Github, Linkedin, Mail, SendHorizontal, Twitter } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { NavBar } from "~/components/nav-bar";
import { BrutalButton } from "~/components/ui/brutal-button";
import { PageHeader } from "~/components/ui/page-header";
import { CopyEmail } from "./_components/copy-email";

export const metadata: Metadata = {
  title: "Contact — Shadrach Esin",
  description:
    "Get in touch with Shadrach Esin about mobile, fullstack, and product engineering work.",
};

const EMAIL = "esinshadrachrafe@gmail.com";

const channels = [
  {
    name: "GitHub",
    handle: "EsinShadrach",
    href: "https://github.com/EsinShadrach",
    icon: Github,
  },
  {
    name: "LinkedIn",
    handle: "Shadrach Rafe Esin",
    href: "https://www.linkedin.com/in/shadrach-rafe-esin-163125271/",
    icon: Linkedin,
  },
  {
    name: "X",
    handle: "@rsty_rafe",
    href: "https://x.com/rsty_rafe",
    icon: Twitter,
  },
];

export default function ContactPage() {
  return (
    <main className="container mx-auto">
      <NavBar />
      <PageHeader
        eyebrow="Let's work together"
        title="Contact"
        subtitle="Got a project, a role, or an idea worth building? I'd like to hear it."
      />

      <section className="grid mt-24 md:mt-36 lg:grid-cols-2 gap-0">
        <div className="flex flex-col justify-center p-8 border border-black md:p-12">
          <Mail className="w-10 h-10" strokeWidth={1.5} />
          <h2 className="mt-6 text-4xl font-black uppercase md:text-6xl">
            Send a message
          </h2>
          <p className="mt-4 text-lg italic opacity-75 md:text-xl">
            The fastest way to reach me is email — I read everything and reply
            to anything real.
          </p>

          <div className="mt-10">
            <CopyEmail email={EMAIL} />
          </div>

          <BrutalButton
            href={`mailto:${EMAIL}`}
            label="Open in mail app"
            icon={SendHorizontal}
            external
            className="mt-6"
          />
        </div>

        <div className="border border-black lg:border-l-0">
          {channels.map((channel) => (
            <Link
              key={channel.name}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-8 transition-colors duration-300 border-b border-black md:p-12 last:border-b-0 hover:bg-black hover:text-white group"
            >
              <div>
                <div className="text-sm font-bold tracking-widest uppercase opacity-60">
                  {channel.name}
                </div>
                <div className="mt-2 text-2xl font-semibold md:text-3xl">
                  {channel.handle}
                </div>
              </div>
              <channel.icon
                className="w-8 h-8 transition-transform duration-300 shrink-0 group-hover:scale-110"
                strokeWidth={1.5}
              />
            </Link>
          ))}
        </div>
      </section>

      <section className="p-12 mt-24 mb-24 text-center border border-black md:p-24 bg-[rgb(249_249_249)]">
        <h2 className="text-3xl font-black uppercase md:text-5xl">
          Currently open to work
        </h2>
        {/* TODO: update this line — availability, contract vs. full-time,
            timezone, notice period. */}
        <p className="max-w-xl mx-auto mt-4 text-lg italic opacity-75 md:text-xl">
          Available for select freelance and full-time opportunities.
        </p>
      </section>
    </main>
  );
}
