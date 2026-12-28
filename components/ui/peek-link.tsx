"use client";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FOLLOW_SPRING } from "~/lib/motion";
import { whenSettled } from "~/lib/when-settled";

/**
 * An inline link that shows a picture of where it goes. The picture sits above
 * the link, slides along with the cursor and tips slightly as it goes.
 * Keyboard and touch just get the link.
 */
export function PeekLink({
  href,
  image,
  children,
}: {
  href: string;
  image: StaticImageData;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, FOLLOW_SPRING);
  // Height comes from the link, not the cursor, so the picture doesn't bob.
  const top = useMotionValue(0);
  // Cursor speed is noisy, so the tip gets a second, softer spring.
  const tip = useSpring(
    useTransform(useVelocity(x), [-1200, 1200], [-5, 5], { clamp: true }),
    { stiffness: 90, damping: 22 },
  );

  // Fetched once the page has settled, and only where there's a cursor.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    return whenSettled(() => setWanted(true));
  }, []);

  const show = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse") return;
    top.set(event.currentTarget.getBoundingClientRect().top);
    x.jump(event.clientX);
    setWanted(true);
    setOpen(true);
  };

  const follow = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse" || reduceMotion) return;
    x.set(event.clientX);
  };

  return (
    <Link
      href={href}
      onPointerEnter={show}
      onPointerMove={follow}
      onPointerLeave={() => setOpen(false)}
      className="whitespace-nowrap bg-[linear-gradient(var(--ink),var(--ink))] bg-[length:100%_2px] bg-bottom bg-no-repeat font-bold transition-[background-size,color] duration-300 ease-expo hover:bg-[length:100%_100%] hover:text-paper"
    >
      {children}
      <motion.span
        aria-hidden
        style={{ x, y: top, rotate: reduceMotion ? 0 : tip }}
        className="pointer-events-none fixed left-0 top-0 z-50 block will-change-transform"
      >
        <motion.span
          initial={false}
          animate={
            open
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.92, y: 12 }
          }
          transition={{
            duration: open ? 0.35 : 0.18,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute bottom-3 left-0 block w-[22rem] origin-bottom border border-ink bg-ink p-2"
          style={{ x: "-50%" }}
        >
          {wanted ? (
            <Image
              src={image}
              alt=""
              sizes="22rem"
              loading="eager"
              className="block aspect-video h-auto w-full rounded-md object-cover"
            />
          ) : null}
        </motion.span>
      </motion.span>
    </Link>
  );
}
