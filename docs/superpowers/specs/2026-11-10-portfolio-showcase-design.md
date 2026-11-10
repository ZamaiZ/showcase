# Portfolio Showcase — Design Spec

## Intent

Turn the existing Next.js starter into a polished, static portfolio page. The page is a visual index of shipped and in-progress software work; visitors are already familiar with the work, so the interface should make the projects and their screens easy to browse without persuasive copy.

## Goals

- Put four image-led project cases first: TAVVI, Suite Rankup, EHFI, and Petshop.
- Present TAVVI as one product with two distinct versions: TAVVI Legacy and TAVVI App. The Legacy view uses the three available screenshots. The App view is clearly labeled as a new version and links to its repository without inventing a product screenshot.
- Make every available project screenshot open in an animated, keyboard-accessible image viewer with previous/next navigation.
- Add a compact archive of eight other public projects, each with a factual one-line description and a direct repository link.
- Use a refined, editorial visual system with clear project hierarchy, high quality spacing, responsive layouts, icons, and varied Motion choreography.
- Keep all content local and static so the site can be deployed to Vercel without a database, API, or persistence layer.
- Serve the root route through Vercel's Next.js adapter and pin the framework in repository configuration.
- Add a custom, accessible 404 experience that matches the showcase and uses Motion with reduced-motion support.
- Expose accurate crawl and machine-readable site information through robots, sitemap, `llms.txt`, metadata, and JSON-LD.

## Confirmed content scope

### Featured cases

1. **TAVVI** — one case containing the Legacy and App versions. Legacy links to `https://github.com/ZamaiZ/tavvi-legacy`; App links to `https://github.com/ZamaiZ/tavvi-app`.
2. **Suite Rankup** — prospecting, CRM, and SEO analysis screens from the Suite project. Link to `https://github.com/ZamaiZ/suite`.
3. **EHFI** — activity discovery and student/professional experiences. The local EHFI Expo codebase may be mentioned as the mobile companion; only the public `https://github.com/ehfitech/ehfi` repository receives a public repository link.
4. **Petshop Management** — agenda, inventory, and sales workflows. Link to `https://github.com/ZamaiZ/petshop-management`.

### Compact archive

- NFC Menu — `https://github.com/ZamaiZ/nfc-menu`
- Astro Boilerplate CMS — `https://github.com/ZamaiZ/astro-boilerplate-cms`
- Monolithic SEO — `https://github.com/ZamaiZ/monolithic-seo`
- Zamai.OS — `https://github.com/ZamaiZ/zamai.os`
- MoviMundo — `https://github.com/ZamaiZ/movimundo`
- Madri Paisagismo Prévia — `https://github.com/ZamaiZ/madri-paisagismo-previa`
- BL Ambiental Prévia — `https://github.com/ZamaiZ/bl-ambiental-previa`
- YouTube Downloader — `https://github.com/ZamaiZ/yt-downloader`

`adm` and `cli` are explicitly excluded. The showcase repository itself is not a portfolio item. No claims should be added where the repository or local source does not establish the project's purpose.

## Visual direction

- Use a warm editorial canvas with soft paper-like neutrals, deep ink, restrained evergreen/teal accents, hairline borders, and generous whitespace.
- Use the existing Geist and Inter font setup, with a restrained serif italic accent from a system font stack for editorial contrast. Do not add font dependencies or remote image assets.
- Start with the **Showcase** title, a plain project label, and a short format taxonomy. Do not add a personal name, job title, contact CTA, slogan, or invented bio.
- Give featured cases distinct compositions and supporting colors so the work feels curated rather than repeated as identical cards. Preserve each screenshot's native color and legibility.
- Keep the archive compact, scannable, and secondary to the four image-led cases.
- Provide both light and dark themes using semantic CSS tokens and a clearly labeled theme control.
- Use Lucide icons as supporting wayfinding and metadata; do not use emoji as icons.

## Interaction and motion

- Use `motion/react` from the installed `motion` package. Keep the first screen readable immediately; use a restrained stagger for the masthead and intro metadata.
- Reveal featured projects as they enter view with varied, short opacity/transform treatments. Use hover/focus feedback for image buttons, repository links, and cards.
- Add a two-option TAVVI version selector. Animate the version panel content on change and keep the selected state explicit.
- Use the shadcn Base UI Dialog for the screenshot viewer. Animate its image/panel transition, provide visible close/previous/next controls, and keep keyboard focus behavior from the primitive.
- Respect `prefers-reduced-motion`: render the same content without nonessential movement and avoid parallax or scroll-scrubbing.
- Motion must not delay reading, disable controls, or cause layout shifts.

## Accessibility and responsive behavior

- Set the document language to `pt-BR` and add page metadata in the App Router layout.
- Use semantic headings, descriptive image alternatives, accessible names for icon-only controls, visible focus styles, and keyboard-operable controls.
- Use Next.js `Image` for the local screenshots, reserve their aspect ratios, and provide responsive `sizes` values.
- Reflow the featured cases and archive into a single readable column on narrow screens. Keep touch targets comfortably sized and prevent horizontal overflow.
- Keep the custom not-found page inside the root layout so its theme provider and semantic tokens apply. Provide a working home link and a direct anchor to projects.
- Use distinct Motion entrance treatments for the 404 digits and supporting content; keep decorative movement subtle and disabled when reduced motion is requested.

## Deployment and discovery

- The canonical public URL is `https://showcase-five-red.vercel.app/` until a custom domain is configured.
- `vercel.json` sets `framework` to `nextjs`; Vercel Project Settings use the Next.js Framework Preset, repository root, and default Next.js output behavior.
- `app/robots.ts` allows public crawling and points to the canonical sitemap. `app/sitemap.ts` lists the one public page; the 404 route is excluded.
- `public/llms.txt` describes the showcase and links to project repositories using claims already supported by the portfolio data.
- JSON-LD describes the site as a collection of software projects and derives entries from the static portfolio data. Do not invent a named person, role, contact channel, live product URL, or unsupported capability.
- Root metadata includes a canonical URL, Portuguese locale, concise title and description, and social metadata based on the same canonical host.

## Non-goals and constraints

- No database, API, authentication, forms, persistence, contact section, job title, or marketing slogans.
- No new dependencies; `motion`, shadcn Base UI, Tailwind, and Lucide are already installed.
- No changes to the existing screenshots or source projects.
- Follow the repository instructions: do not run Git, tests, typecheck, build, or lint. No tests will be added.
- Do not add analytics, a database, crawler-specific allowlists, or more marketing copy as part of the deployment/SEO work.

## Implementation calls left to the builder

- Use a small static TypeScript data module for featured and archived project metadata.
- Keep the route page server-rendered and isolate Motion, theme control, version selection, and image viewer state in a client component.
- Reuse the repository's shadcn `Button`, `Badge`, and `Dialog` primitives where they fit; compose custom editorial project layouts around them.

