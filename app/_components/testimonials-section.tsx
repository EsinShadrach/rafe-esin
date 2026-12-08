"use client";
import { Quote } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import React from "react";
import { SectionHeading } from "~/components/ui/section-heading";
import { cn } from "~/lib/utils";
import { testimonials, type Testimonial } from "~/lib/testimonials";

function Card({ testimonial }: { testimonial: Testimonial }) {
  const byline = (
    <div>
      <div className="text-xl font-semibold">{testimonial.name}</div>
      <div className="mt-1 text-sm font-bold tracking-widest uppercase opacity-60">
        {testimonial.role}
        {testimonial.company ? ` · ${testimonial.company}` : ""}
      </div>
    </div>
  );

  return (
    <figure className="flex flex-col justify-between h-full p-8 transition-colors duration-300 bg-white md:p-12 hover:bg-black hover:text-white group">
      <Quote
        className="w-10 h-10 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
        strokeWidth={1}
      />
      <blockquote className="mt-8 text-2xl font-medium leading-snug md:text-3xl">
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-10">
        {testimonial.href ? (
          <Link
            href={testimonial.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            {byline}
          </Link>
        ) : (
          byline
        )}
      </figcaption>
    </figure>
  );
}

export function TestimonialsSection() {
  if (testimonials.length === 0) return null;

  return (
    <section className="mt-36">
      <SectionHeading
        title="Testimonials"
        subtitle="Kind words from the people I've built with."
      />

      <div
        className={cn(
          "grid mt-24 border-t border-l border-black",
          testimonials.length > 1 && "lg:grid-cols-2",
        )}
      >
        {testimonials.map((testimonial, index) => (
          <motion.div
            key={`${testimonial.name}-${index}`}
            initial={{ y: 40, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: (index % 2) * 0.15 }}
            className="border-b border-r border-black"
          >
            <Card testimonial={testimonial} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
