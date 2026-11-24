import type { Metadata } from "next";
import { notFound } from "next/navigation";
import React from "react";
import { NavBar } from "~/components/nav-bar";
import { BrutalButton } from "~/components/ui/brutal-button";
import { formatPostDate, getPost, posts } from "~/lib/posts";

type Params = { params: { slug: string } };

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const post = getPost(params.slug);
  if (!post) return { title: "Post not found — Shadrach Esin" };

  return {
    title: `${post.title} — Shadrach Esin`,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
    },
  };
}

export default function BlogPostPage({ params }: Params) {
  const post = getPost(params.slug);
  if (!post) notFound();

  return (
    <main className="container mx-auto">
      <NavBar />

      <article className="pt-[7.5rem] md:pt-40">
        <div className="relative w-full py-16 md:py-24 bg-[rgb(249_249_249)]">
          <div className="absolute inset-x-0 top-0 h-px bg-black animate-width" />
          <div className="absolute inset-y-0 left-0 w-px h-full bg-black animate-height" />
          <div className="absolute inset-y-0 right-0 w-px h-full bg-black animate-height" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-black animate-width" />

          <div className="px-6 md:px-12">
            <div className="flex flex-wrap items-center text-sm font-bold tracking-widest uppercase gap-3 opacity-60">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span className="w-1.5 h-1.5 bg-black rounded-full" />
              <span>{post.readingTime} min read</span>
            </div>
            <h1 className="max-w-4xl mt-4 text-4xl font-black uppercase md:text-7xl">
              {post.title}
            </h1>
          </div>
        </div>

        <div className="max-w-3xl mt-16">
          {post.body.map((paragraph, index) => (
            <p key={index} className="mb-6 text-lg leading-relaxed md:text-xl">
              {paragraph}
            </p>
          ))}
        </div>
      </article>

      <div className="mt-24 mb-24">
        <BrutalButton
          href="/blog"
          label="All posts"
          className="w-full md:w-1/3"
        />
      </div>
    </main>
  );
}
