# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working principles

Guidelines to reduce common mistakes. They bias toward caution over speed — for trivial tasks, use judgment.

### 1. Think before coding
Don't assume, don't hide confusion, surface tradeoffs.
- State assumptions explicitly; if uncertain, ask.
- If multiple interpretations exist, present them — don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop, name what's confusing, and ask.

### 2. Simplicity first
Minimum code that solves the problem, nothing speculative.
- No features, abstractions, "configurability", or error handling beyond what was asked.
- This is a small static content site — prefer plain Astro components and CSS over new dependencies or React islands unless interactivity actually requires them.
- If 200 lines could be 50, rewrite it. Would a senior engineer call it overcomplicated? Then simplify.

### 3. Surgical changes
Touch only what you must; clean up only your own mess.
- Don't "improve" adjacent code, comments, or formatting; don't refactor what isn't broken.
- Match the existing Biome style even if you'd do it differently — don't add lint rules or reformat unrelated files.
- Remove imports/variables your change orphaned; leave pre-existing dead code (including `archive/`) alone unless asked, just mention it.
- The test: every changed line traces directly to the request.

### 4. Goal-driven execution
Define success criteria, then verify — there is **no test suite here**, so verification means exercising the real output:
- Content/routing/schema changes → run `bun run build` (it prerenders every page and runs `astro check`); a clean build is the pass condition.
- Component/style changes → drive `bun run dev` and confirm the affected page(s) render as intended; homepage changes → also verify against `src/content/home/index.yaml` blocks.
- Keystatic schema changes → open `/keystatic` in dev and confirm the editor loads without schema errors.
- Always finish with `bun run lint` (and `bun run format` if you touched formatting).
- For multi-step tasks, state a brief plan up front as `step → verify: check`, then loop until each check passes.

## Overview

Personal website and blog of Jordi Rivero (jrivero.net), in Spanish. Built with Astro 7, statically generated, deployed to Vercel. Content is authored in Markdoc/Markdown and edited through Keystatic (a Git-backed CMS).

## Commands

Package manager is **bun** (pinned to `bun@1.4.5`).

- `bun run dev` — start the dev server
- `bun run build` — production build (`astro build`)
- `bun run format` — format with Biome (`biome format --write .`)
- `bun run lint` — lint with Biome (`biome lint .`)

There is no test suite. Type/diagnostic checking runs as part of `astro build` (via `@astrojs/check`).

Keystatic CMS UI is served at `/keystatic` when the dev server is running.

## Architecture

### Rendering & deployment
- **Output is `static`** (`astro.config.ts`), with the Vercel adapter. Everything is prerendered at build time.
- Markdown is processed by **Satteri** (`@astrojs/markdown-satteri`) with the `directive` feature enabled. Posts also use **Markdoc** (`.mdoc` files, `@astrojs/markdoc` integration).
- React is available as an integration for interactive islands.

### Content collections (`src/content.config.ts`)
Three glob-loaded collections, all with `.passthrough()` schemas so extra frontmatter is preserved:
- **posts** — `src/content/posts/**/*.{md,mdoc}` (most posts are `.mdoc`). `pubDate` is coerced to a `Date` via a `z.preprocess`; `author` defaults to "Jordi Rivero".
- **calistenia** — `src/content/calistenia/**/*.{md,mdoc}` (a separate `.md` section on calisthenics).
- **pages** — `src/content/pages/**/*.{md,mdoc}`.

### Routing (`src/pages/`)
- `[slug].astro` → renders the `pages` collection.
- `posts/[...slug].astro` → renders `posts`; `posts/index.astro` is the blog listing.
- `calistenia/[...slug].astro` + `calistenia/index.astro` → the calisthenics section.
- Dynamic routes use `getStaticPaths` + `render(entry)`. **Layout override convention:** if an entry's frontmatter has a `layout` field, its `<Content />` renders standalone; otherwise it's wrapped in `BaseLayoutMarkdown`.
- Standalone `.astro`/`.md` pages also live directly in `src/pages/` (e.g. `simulador-hipoteca.astro`, `multiplica.astro`, `ajedrez.md`).

### Layouts & the homepage
- `BaseLayout.astro` — general pages (Jost font, `Header` + `Footer`, `HeadSEO`). `BaseLayoutMarkdown.astro` — content-collection entries.
- The **homepage (`src/pages/index.astro`) is block-driven**, not a layout. It reads the Keystatic `home` singleton from `src/content/home/index.yaml` via `createReader`, then renders an ordered list of typed blocks by discriminant (`hero`, `mission`, `cta`, `investment`, `featureGrid`, `finalCta`) to matching components in `src/components/home/`. To add a homepage block type: extend the singleton schema in `keystatic.config.ts`, add the component, and add a `case` in `index.astro`'s switch.

### Keystatic CMS (`keystatic.config.ts`)
- Storage is **GitHub** (`repo: jrivero/jrivero.net`) in production and **local** files in dev.
- Manages the `home` singleton (the block schema above), plus `posts` and `pages` collections. Editing content through Keystatic writes to the same files the Astro collections read.

## Conventions

- **Import alias:** `@/*` maps to `src/*` (`tsconfig.json`). Use `@/components/...`, `@/layouts/...`, etc.
- **Formatting/linting is Biome**, not ESLint/Prettier. `biome.json` is deliberately minimal: Biome's defaults (recommended rules, double quotes, trailing commas) plus 2-space indent, full `.astro` template support and Tailwind directives in CSS. Fix lint findings in code rather than turning rules off.
- Site language is Spanish (`lang="es"`).
- Analytics: privacy-friendly **Umami** (`eu.umami.is`), loaded inline in layouts/pages.
- `archive/` holds retired pages and mockups — not part of the built site; ignore unless explicitly asked.

## Notes

- `AGENTS.md` is just a pointer to this file, so agents that look for that filename land here. This file is the single source of truth — edit it, not `AGENTS.md`.
