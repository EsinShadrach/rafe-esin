"use client";
import { ArrowRight, ArrowUp, Layers, Mail, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { BrutalButton } from "~/components/ui/brutal-button";
import SocialButtons from "~/components/social-buttons";
import { hasPosts } from "~/lib/posts";

const routes = [
  { name: "Home", href: "/" },
  { name: "Projects", href: "/projects" },
  { name: "About", href: "/about" },
  ...(hasPosts ? [{ name: "Blog", href: "/blog" }] : []),
  { name: "Contact", href: "/contact" },
];

const skills = [
  "Mobile apps",
  "Web products",
  "Real-time systems",
  "Developer tools",
];

const HoverContext = React.createContext(false);

function NavItem({
  label,
  href,
  isActive,
  isHovered,
  onMouseEnter,
  onMouseLeave,
}: {
  label: string;
  href: string;
  isActive: boolean;
  isHovered: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const isAnythingHovered = React.useContext(HoverContext);
  const shouldDim = isAnythingHovered && !isHovered;

  return (
    <li
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="flex items-center h-10"
    >
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={`text-lg md:text-xl font-semibold transition-all duration-300 relative ml-[calc(var(--unit)*0.36)] group/link
          after:content-[''] after:bg-black after:w-1 after:h-10 after:absolute after:-left-[calc(var(--unit)*0.36)] after:top-1/2 after:-translate-y-1/2 after:transition-opacity after:duration-300
          ${shouldDim ? "opacity-50" : "opacity-100"}
          ${isHovered ? "after:opacity-100" : isActive && shouldDim ? "after:opacity-50" : isActive ? "after:opacity-100" : "after:opacity-0"}`}
      >
        <span className="flex items-center">
          <span className="w-0 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover/link:w-5">
            <ArrowRight className="w-5 h-5 shrink-0" />
          </span>
          <span className="transition-all duration-300 group-hover/link:translate-x-2 group-hover/link:scale-105 tracking-wide">
            {label}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function Footer() {
  const pathname = usePathname();
  // On the contact page itself, the big button goes somewhere else.
  const here = pathname === "/contact";
  const Badge = here ? Layers : Mail;
  const Go = here ? ArrowRight : SendHorizontal;
  const [routesHovered, setRoutesHovered] = React.useState<number | null>(null);

  return (
    <footer className="container flex flex-col items-end justify-center relative z-10">
      {/* Stacked on mobile; side by side (links | CTA) from lg. */}
      <div className="w-full grid lg:grid-cols-2">
        <div className="flex flex-col">
          {/* Column 2, so both edges land on grid lines. */}
          <BrutalButton
            href="#top"
            label="Back to top"
            icon={ArrowUp}
            className="ml-auto hidden w-1/2 lg:block"
          />
          <div className="grid min-h-[18rem] w-full flex-1 grid-cols-2">
            <nav
              aria-label="Footer"
              className="w-full h-full py-8 grid-b grid grid-cols-1 place-content-center"
            >
              <HoverContext.Provider value={routesHovered !== null}>
                <ul>
                  {routes.map((route, idx) => (
                    <NavItem
                      key={route.href}
                      label={route.name}
                      href={route.href}
                      isActive={pathname === route.href}
                      isHovered={routesHovered === idx}
                      onMouseEnter={() => setRoutesHovered(idx)}
                      onMouseLeave={() => setRoutesHovered(null)}
                    />
                  ))}
                </ul>
              </HoverContext.Provider>
            </nav>
            {/* Plain list, not links — there are no per-skill pages. */}
            <div className="w-full h-full py-8 grid-b grid grid-cols-1 place-content-center">
              <ul className="space-y-3 px-[calc(var(--unit)*0.36)]">
                {skills.map((skill) => (
                  <li
                    key={skill}
                    className="text-base font-semibold tracking-wide md:text-xl"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="w-full min-h-[24rem] bg-ink flex flex-col items-center justify-center p-8 md:p-12 text-center">
          <Badge className="w-8 h-8 mb-4 text-paper" strokeWidth={1.5} />
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase mb-2 text-paper">
            {here ? "See the work" : "Get In Touch"}
          </h2>
          <p className="text-xl md:text-2xl mb-10 md:mb-12 text-paper/90 tracking-wide font-medium">
            {here ? "Everything I've built, in motion" : "Let's work together!"}
          </p>
          {/* The link stays put and listens; only its face moves. */}
          <Link
            href={here ? "/projects" : "/contact"}
            className="group w-full max-w-2xl md:w-11/12"
          >
            <div className="w-full bg-paper text-ink px-6 py-5 md:px-8 md:py-6 flex items-center justify-between gap-4 transition-transform duration-300 ease-expo group-hover:-translate-y-1 group-hover:translate-x-1">
              <span className="text-base md:text-xl font-bold tracking-widest uppercase text-left">
                {here ? "Open the projects" : "Send a message"}
              </span>
              <Go
                className="w-6 h-6 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </div>
          </Link>
        </div>
      </div>
      <div className="w-full">
        <SocialButtons />
      </div>
      <div className="w-full">
        {/* Set a little wider than the page: R and N carry 9.7 of empty space on
            either side, and it's their ink that should meet the edge lines. */}
        <svg
          className="h-auto w-[calc(100%+1px)] max-w-none overflow-visible"
          viewBox="0 0 810 200"
          preserveAspectRatio="xMidYMax meet"
          role="img"
          aria-label="Rafe Esin"
        >
          <text
            x={-9.7}
            y="85%"
            textLength={829.4}
            lengthAdjust="spacingAndGlyphs"
            className="font-black uppercase selection:bg-black selection:fill-white"
            style={{ fontSize: "168px" }}
          >
            Rafe Esin
          </text>
        </svg>
      </div>
    </footer>
  );
}
