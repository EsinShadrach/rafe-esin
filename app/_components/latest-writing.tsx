"use client";
import { ArrowUpRight, PenLine } from "lucide-react";
import Link from "next/link";
import React from "react";
import { BrutalButton } from "~/components/ui/brutal-button";
import { SectionHeading } from "~/components/ui/section-heading";
import { formatPostDate, sortedPosts } from "~/lib/posts";

/** Three most recent posts. Hidden until there's at least one. */
export function LatestWriting() {
  const latest = sortedPosts.slice(0, 3);
  if (latest.length === 0) return null;

  return (
    <section className="mt-36">
      <SectionHeading
        title="Writing"
        subtitle="Notes on engineering, architecture, and the craft of shipping."
      />

      <div className="mt-24 border border-black">
        {latest.map((post) => (
          <Link key={post.slug} href={`/blog/${post.slug}`} className="block">
            <article className="grid bg-white transition-colors duration-300 border-b border-black md:grid-cols-4 last:border-b-0 hover:bg-black hover:text-white group">
              <div className="p-6 text-sm font-bold tracking-widest uppercase opacity-60 md:border-r border-black group-hover:border-white/20">
                <div>{formatPostDate(post.date)}</div>
                <div className="mt-1">{post.readingTime} min read</div>
              </div>
              <div className="flex items-start justify-between p-6 md:col-span-3 gap-6">
                <div>
                  <h3 className="text-3xl font-semibold md:text-4xl">
                    {post.title}
                  </h3>
                  <p className="mt-3 leading-relaxed opacity-80">
                    {post.excerpt}
                  </p>
                </div>
                <ArrowUpRight
                  className="w-8 h-8 transition-transform duration-300 shrink-0 group-hover:-translate-y-1 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </div>
            </article>
          </Link>
        ))}
      </div>

      <div className="flex">
        <div className="hidden w-full lg:block" />
        <div className="hidden w-full lg:block" />
        <div className="hidden w-full lg:block" />
        <BrutalButton
          href="/blog"
          label="Read the blog"
          icon={PenLine}
          className="w-full"
        />
      </div>
    </section>
  );
}
