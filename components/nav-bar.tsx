"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { RafeMark, RafeWordmark } from "~/components/icons/rsty_rafe";
import { ResumeButton } from "~/components/resume-button";
import { BrutalButton } from "~/components/ui/brutal-button";
import { cn } from "~/lib/utils";
import NavbarContainer from "./navbar-container";

export function NavBar({
  back,
}: {
  /** A way back up, in column 3 of the header row. */
  back?: { href: string; label: string };
}) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isContainerVisible, setIsContainerVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close on navigation (covers back/forward too, not just menu clicks).
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    if (isMenuOpen) {
      // Delay GridLines until container animation finishes (500ms)
      const timer = setTimeout(() => {
        setIsContainerVisible(true);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setIsContainerVisible(false);
    }
  }, [isMenuOpen]);

  useEffect(() => {
    // Disable/enable body scroll when menu is open/closed
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    // Cleanup function to reset overflow when component unmounts
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  const collapsed = isScrolled && !isMenuOpen;

  return (
    <>
      {/* Columns 3 and 4 of the header row. Unlike the logo they scroll away. */}
      <div className="container pointer-events-none absolute inset-x-0 top-[var(--top)] z-20 hidden justify-end md:flex">
        {back ? (
          <BrutalButton
            href={back.href}
            label={back.label}
            icon={ArrowLeft}
            className="pointer-events-auto w-1/4"
          />
        ) : null}
        <ResumeButton className="pointer-events-auto w-1/4" />
      </div>

      <header className="fixed top-[var(--top)] z-[100] flex h-unit">
        <button
          type="button"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="site-menu"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={cn(
            "grid-b group flex h-unit w-unit flex-col items-center justify-center gap-[7px] transition-colors duration-300",
            isMenuOpen
              ? "grid-b-dark bg-ink text-paper"
              : "bg-paper text-ink hover:bg-ink hover:text-paper",
          )}
        >
          {["top", "middle", "bottom"].map((bar) => (
            <span
              key={bar}
              className={cn(
                "h-0.5 w-[34%] bg-current transition duration-300 ease-out",
                !isMenuOpen && bar === "middle" && "group-hover:scale-x-50",
                isMenuOpen && bar === "top" && "translate-y-[9px] rotate-45",
                isMenuOpen && bar === "middle" && "opacity-0",
                isMenuOpen && bar === "bottom" && "-translate-y-[9px] -rotate-45",
              )}
            />
          ))}
        </button>

        <Link
          href="/"
          aria-label="Rafe Esin, home"
          className={cn(
            "flex h-full items-center overflow-hidden bg-ink text-paper transition-[width] duration-700 ease-expo",
            collapsed
              ? "w-unit"
              : "w-[calc(var(--unit)*3)] md:w-[calc(var(--col)-var(--unit))]",
          )}
        >
          <span className="grid h-unit w-unit shrink-0 place-items-center">
            <RafeMark className="w-[46%]" />
          </span>
          <RafeWordmark
            className={cn(
              "h-[40%] shrink-0 transition duration-500 ease-expo",
              collapsed ? "translate-x-6 opacity-0" : "opacity-100",
            )}
          />
        </Link>
      </header>

      <NavbarContainer
        isMenuOpen={isMenuOpen}
        isContainerVisible={isContainerVisible}
        onNavigate={() => setIsMenuOpen(false)}
      />
    </>
  );
}
