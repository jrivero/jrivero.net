import markdoc from "@astrojs/markdoc";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import keystatic from "@keystatic/astro";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import vercel from "@astrojs/vercel";
import { satteri } from "@astrojs/markdown-satteri";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

// Draft posts (`draft: true` in frontmatter) are kept out of the sitemap.
const postsDir = resolve("src/content/posts");
const draftUrls = new Set(
  readdirSync(postsDir)
    .filter((file) => /\.(md|mdoc)$/.test(file))
    .filter((file) => {
      const frontmatter = readFileSync(resolve(postsDir, file), "utf8").split(/^---$/m)[1] ?? "";
      return /^draft:\s*true/m.test(frontmatter);
    })
    .map((file) => `/posts/${file.replace(/\.(md|mdoc)$/, "")}/`),
);

// https://astro.build/config
export default defineConfig({
  site: "https://jrivero.net",

  integrations: [
    react(),
    markdoc(),
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        return (
          !draftUrls.has(pathname) &&
          !pathname.startsWith("/old-index/") &&
          !pathname.startsWith("/keystatic")
        );
      },
    }),
    keystatic(),
  ],

  output: "static",

  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 1000,
    },
  },

  markdown: {
    processor: satteri({
      features: { directive: true },
    }),
  },

  adapter: vercel(),
});
