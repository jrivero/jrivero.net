import { type CollectionEntry, getCollection } from "astro:content";

export type Post = CollectionEntry<"posts">;

// Published posts (no drafts), newest first. Drafts are still built by
// posts/[...slug].astro so they stay reachable by URL.
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

// ~220 words per minute, minimum 1.
export function readingTime(body: string | undefined): number {
  const words = (body ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// "18 jun 2024"
export function formatDate(date: Date): string {
  return date.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
}
