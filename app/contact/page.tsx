import { AlarmClock, AtSign, Github, Linkedin } from "lucide-react";
import React from "react";
import { PostIcon } from "~/components/icons/post";
import { XIcon } from "~/components/icons/x";
import { NavBar } from "~/components/nav-bar";
import { BoxLines } from "~/components/ui/box-lines";
import { CornerCells } from "~/components/ui/corner-cells";
import { DisplayHeading } from "~/components/ui/display-heading";
import { LiftPlate } from "~/components/ui/lift-plate";
import { SplitLabel } from "~/components/ui/split-label";
import { share } from "~/lib/share";
import { Postcard } from "./_components/postcard";
import { TwoClocks } from "./_components/two-clocks";

export const metadata = share({
  title: "Contact — Shadrach Esin",
  description:
    "Send Shadrach Rafe Esin a postcard about a full-time engineering role, something to build, or just to say hello.",
  path: "/contact",
  picture: "contact",
});

const elsewhere = [
  {
    name: "LinkedIn",
    handle: "shadrach-rafe-esin-163125271",
    href: "https://www.linkedin.com/in/shadrach-rafe-esin-163125271",
    icon: Linkedin,
  },
  {
    name: "GitHub",
    handle: "EsinShadrach",
    href: "https://github.com/EsinShadrach",
    icon: Github,
  },
  {
    name: "X",
    handle: "@rsty_rafe",
    href: "https://x.com/rsty_rafe",
    icon: XIcon,
  },
];

export default function ContactPage() {
  return (
    <main className="container">
      <NavBar />

      <header className="pt-header">
        <div className="relative bg-paper/70 px-4 py-[calc(var(--unit)*0.9)] text-center">
          <BoxLines now />
          <SplitLabel left="Open to" right="Full-time">
            <PostIcon className="w-[calc(var(--unit)*0.8)]" />
          </SplitLabel>
          <DisplayHeading
            as="h1"
            text="Send me a *postcard*"
            className="mx-auto mt-[calc(var(--unit)*0.36)] max-w-[12em] [font-size:clamp(2.1rem,4.97vw,6rem)]"
          />
          <p className="type-intro mx-auto mt-[calc(var(--unit)*0.36)] max-w-[44ch]">
            Hiring, building something, or just curious? Fill in the blanks,
            pick a stamp, and it&apos;s on its way.
          </p>
        </div>
      </header>

      <Postcard />

      <section
        aria-label="Time and other ways to reach me"
        className="mb-36 mt-[calc(var(--unit)*2)] grid md:grid-cols-2"
      >
        <div>
          <CornerCells icon={AlarmClock} />
          <TwoClocks />
        </div>
        <div className="mt-unit md:mt-[calc(var(--unit)*2)]">
          <CornerCells icon={AtSign} className="ml-auto" />
          <ul>
            {elsewhere.map(({ name, handle, href, icon: Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative block hover:z-10"
                >
                  <LiftPlate
                    className="group relative h-[calc(var(--unit)*1.5)] bg-ink hover:z-10"
                    faceClassName="grid-b bg-paper"
                  >
                    <span className="flex h-full items-center justify-between px-[calc(var(--unit)*0.36)]">
                      <span>
                        <span className="block text-[clamp(0.875rem,1vw,1.125rem)] text-[#5c5b57]">
                          {name}
                        </span>
                        <span className="block text-[clamp(1.25rem,1.9vw,2.25rem)] font-semibold tracking-[-0.03em]">
                          {handle}
                        </span>
                      </span>
                      <Icon
                        aria-hidden
                        strokeWidth={1.25}
                        className="h-8 w-8 shrink-0 transition-transform duration-500 ease-expo group-hover:-rotate-12 group-hover:scale-125"
                      />
                    </span>
                  </LiftPlate>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
