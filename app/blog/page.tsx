import { PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import { NavBar } from "~/components/nav-bar";
import { BrutalButton } from "~/components/ui/brutal-button";
import { PageHeader } from "~/components/ui/page-header";
import { formatPostDate, sortedPosts } from "~/lib/posts";

export const metadata: Metadata = {
  title: "Blog — Shadrach Esin",
  description:
    "Notes on mobile engineering, Flutter, backend architecture, and building products that feel good to use.",
};

export default function BlogPage() {
  return (
    <main className="container mx-auto">
      <NavBar />
      <PageHeader
        eyebrow="Writing"
        title="Blog"
        subtitle="Notes on engineering, architecture, and the craft of shipping."
      />

      <section className="mt-24 mb-24 md:mt-36">
        {sortedPosts.length > 0 ? (
          <div className="border border-black">
            {sortedPosts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`}>
                <article className="grid transition-colors duration-300 border-b border-black md:grid-cols-4 last:border-b-0 hover:bg-black hover:text-white">
                  <div className="p-6 text-sm font-bold tracking-widest uppercase opacity-60 md:border-r border-black">
                    <div>{formatPostDate(post.date)}</div>
                    <div className="mt-1">{post.readingTime} min read</div>
                  </div>
                  <div className="p-6 md:col-span-3">
                    <h2 className="text-3xl font-semibold md:text-4xl">
                      {post.title}
                    </h2>
                    <p className="mt-3 leading-relaxed opacity-80">
                      {post.excerpt}
                    </p>
                    <div className="flex flex-wrap mt-4 text-xs font-bold tracking-widest uppercase gap-3 opacity-60">
                      {post.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-12 text-center border border-black md:p-24">
            <PenLine className="w-12 h-12 opacity-40" strokeWidth={1} />
            <h2 className="mt-8 text-4xl font-black uppercase md:text-6xl">
              Nothing here yet
            </h2>
            <p className="max-w-lg mt-4 text-lg italic opacity-60 md:text-xl">
              I&apos;m working on the first few posts. In the meantime, the work
              itself is the best read.
            </p>
            <BrutalButton
              href="/projects"
              label="See my projects"
              className="w-full mt-12 max-w-sm"
            />
          </div>
        )}
      </section>
    </main>
  );
}
