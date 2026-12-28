export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date, e.g. "2026-08-26". */
  date: string;
  /** Rough read time in minutes. */
  readingTime: number;
  tags: string[];
  /** Body copy, one string per paragraph. Swap for MDX when you outgrow this. */
  body: string[];
};

// TODO: write some posts. The index and [slug] routes render off this array.
export const posts: Post[] = [];

/** Blog links stay out of the nav and footer until this is true. */
export const hasPosts = posts.length > 0;

export function getPost(slug: string): Post | undefined {
  return posts.find((post) => post.slug === slug);
}

export const sortedPosts = [...posts].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
);

export function formatPostDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
