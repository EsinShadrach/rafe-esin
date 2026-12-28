"use client";

import Link from "next/link";
import React, { useState } from "react";
import { hasPosts } from "~/lib/posts";
import { GridLines } from "./utils/lines";
import { ResumeButton } from "./resume-button";
import SocialButtons from "./social-buttons";

interface NavbarContainerProps {
  isMenuOpen: boolean;
  isContainerVisible: boolean;
  onNavigate: () => void;
}

export default function NavbarContainer({
  isMenuOpen,
  isContainerVisible,
  onNavigate,
}: NavbarContainerProps) {
  const [hoveredRoute, setHoveredRoute] = useState<number | null>(null);
  const [routeDirections, setRouteDirections] = useState<{
    [key: number]: "top" | "bottom";
  }>({});

  const handleMouseEnter = (
    event: React.MouseEvent<HTMLElement>,
    idx: number,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const mouseY = event.clientY;
    const centerY = rect.top + rect.height / 2;

    // Determine if mouse entered from top or bottom
    const direction = mouseY < centerY ? "top" : "bottom";
    setRouteDirections((prev) => ({ ...prev, [idx]: direction }));
    setHoveredRoute(idx);
  };

  const handleMouseLeave = () => {
    setHoveredRoute(null);
  };

  const routes = [
    {
      name: "Projects",
      href: "/projects",
    },
    {
      name: "About",
      href: "/about",
    },
    // Hidden until there's something to read.
    ...(hasPosts ? [{ name: "Blog", href: "/blog" }] : []),
    {
      name: "Contact",
      href: "/contact",
    },
  ];

  // `invisible` lands once the slide-out finishes, which keeps the off-screen
  // links out of the tab order and away from screen readers.
  return (
    <div
      id="site-menu"
      className={`fixed top-0 left-0 text-white w-full h-full bg-ink z-[90] transition-[transform,visibility] duration-500 ease-in-out ${
        isMenuOpen ? "translate-x-0 visible" : "-translate-x-full invisible"
      }`}
    >
      {isContainerVisible && <GridLines isWhite />}
      {/* grid-b-dark: rows and social tiles share 1px #333 edges. */}
      <div className="container absolute inset-x-0 top-[var(--top)] hidden md:block">
        <ResumeButton dark className="ml-auto w-1/4" />
      </div>
      <nav className="container relative mt-[calc(var(--top)+var(--unit))] grid-b-dark">
        {routes.map((route, idx) => (
          <Link
            key={route.href}
            href={route.href}
            onClick={onNavigate}
            className="block text-center grid-b bg-ink/70 type-display group"
            onMouseEnter={(e) => handleMouseEnter(e, idx)}
            onMouseLeave={handleMouseLeave}
          >
            <div className="relative overflow-hidden py-[calc(var(--unit)*0.36)]">
              {/* White background that slides in from detected direction */}
              <div
                className={`absolute inset-0 bg-paper transition-transform duration-300 ease-out ${
                  hoveredRoute === idx ? "scale-y-100" : "scale-y-0"
                } ${
                  (routeDirections[idx] || "bottom") === "top"
                    ? "origin-top"
                    : "origin-bottom"
                }`}
              />

              {/* Route text */}
              <div
                className={`relative z-10 transition-colors duration-300 ${
                  hoveredRoute === idx ? "text-ink" : "text-paper"
                }`}
              >
                {route.name}
              </div>
            </div>
          </Link>
        ))}

        {/* From md up it's in the header row instead. */}
        <ResumeButton dark className="md:hidden" />
        <SocialButtons dark />
      </nav>
    </div>
  );
}
