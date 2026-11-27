import type { APIRoute } from "astro";
import { getPublishedPosts } from "@/lib/posts";

export const prerender = true;

const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const items = posts
    .map((post) => {
      const link = `https://jrivero.net/posts/${post.id}/`;
      return `    <item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${post.data.pubDate.toUTCString()}</pubDate>
      <description>${escapeXml(post.data.description ?? "")}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Jordi Rivero</title>
    <link>https://jrivero.net/</link>
    <description>Artículos de Jordi Rivero sobre liderazgo técnico, IA aplicada, arquitectura e inversión en startups.</description>
    <language>es-ES</language>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
