"use client";
import { motion } from "motion/react";
import React from "react";
import { SectionHeading } from "~/components/ui/section-heading";

const steps = [
  {
    title: "Discover",
    description:
      "Get clear on the problem, the people, and the constraints before a single line of code gets written.",
  },
  {
    title: "Design",
    description:
      "Flows, interfaces, and motion worked out up front — so the build has a clear target, not a moving one.",
  },
  {
    title: "Build",
    description:
      "Clean architecture across mobile, web, and backend, shipped in small pieces you can see and test as it grows.",
  },
  {
    title: "Ship & Iterate",
    description:
      "Launch, measure, refine. Performance and polish don't stop at release day.",
  },
];

export function ProcessSection() {
  return (
    <section className="mt-36">
      <SectionHeading
        title="Process"
        subtitle="No black boxes. Here's how an idea turns into something people use."
      />

      <div className="grid mt-24 border-t border-l border-black md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <motion.div
            key={step.title}
            initial={{ y: 40, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.7,
              delay: index * 0.12,
              ease: [0.21, 0.47, 0.32, 0.98],
            }}
            className="relative flex flex-col p-8 overflow-hidden bg-white border-b border-r border-black gap-16 min-h-[22rem] group"
          >
            {/* Fill wipes up from the bottom on hover */}
            <div className="absolute inset-0 bg-black translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" />

            <div className="relative z-10 font-black leading-none text-8xl outlined-text transition-transform duration-500 group-hover:-translate-y-2">
              {String(index + 1).padStart(2, "0")}
            </div>

            <div className="relative z-10 transition-colors duration-300 group-hover:text-white">
              <h3 className="text-3xl font-black uppercase">{step.title}</h3>
              <p className="mt-3 text-base leading-relaxed opacity-75">
                {step.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
