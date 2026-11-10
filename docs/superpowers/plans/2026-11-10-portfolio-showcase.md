# Portfolio Showcase Implementation Plan

> **For agentic workers:** Implement this plan natively in the current workspace. Steps use checkbox syntax for tracking.

**Goal:** Maintain a polished, static Portuguese portfolio that presents four featured cases and a compact archive of eight projects, with a working Vercel root deployment, custom 404, and complete crawl metadata.

**Architecture:** Keep the route and project metadata server-rendered. Place Motion, theme, TAVVI version selection, and the accessible screenshot viewer in one focused client component. Keep the custom not-found interaction in its own client component, generate crawler metadata through App Router conventions, and pin the deployment framework in `vercel.json`.

**Tech Stack:** Next.js 16.4.4 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn Base UI, `motion` 14.12.0, Lucide React.

**Spec:** `docs/superpowers/specs/2026-11-10-portfolio-showcase-design.md`

## Global Constraints

- Keep all portfolio content local and static; add no backend, database, persistence, remote images, or dependencies.
- Set document language to `pt-BR`; all portfolio interface copy is in Portuguese.
- Show TAVVI Legacy and TAVVI App as two versions of one case; do not present Legacy screenshots as App screenshots.
- Exclude `adm`, `cli`, the showcase repo itself, job title, contact CTA, slogan, and invented bio.
- Respect `prefers-reduced-motion`, keyboard use, responsive layouts, semantic image alternatives, and visible focus.
- Follow workspace instructions: do not run Git, tests, typecheck, build, or lint. Do not add tests.
- The canonical public origin is `https://showcase-five-red.vercel.app` until a custom domain is configured.
- Verify the live routes and rendered UI manually in a browser; do not run automated checks.

## Review Focus

- A narrow viewport must keep the project title, screenshots, archive, and controls readable without horizontal overflow.
- The viewer must preserve keyboard focus behavior and expose labeled previous, next, and close controls.
- Reduced-motion preferences must not hide content or leave transitions in an unfinished state.
- TAVVI App must remain visibly distinct from the Legacy screenshots, since no App screenshots are supplied.
- Archive and featured repository links must point to the intended public repositories and open safely in a new tab.
- Light and dark theme colors must preserve text, border, focus, and screenshot contrast.
- The Vercel production project must build with the Next.js Framework Preset and serve the app from the repository root.
- Metadata, `llms.txt`, robots, sitemap, and structured data must remain accurate and avoid personal or unsupported claims.

---

### Task 1: Static content and editorial foundation

**Files:**
- Create: `lib/portfolio-data.ts`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `app/page.tsx`

**Produces:** A server-rendered route with Portuguese metadata and language, semantic theme tokens, and typed local project data for four featured cases plus the eight-item archive.

- [ ] Define typed records for featured projects, TAVVI versions, screenshots, repository links, and archive entries.
- [ ] Set the title, description, Open Graph metadata, and `lang="pt-BR"` in the root layout while keeping the existing theme provider and installed fonts.
- [ ] Replace starter color values with the light/dark editorial palette and add base focus, selection, background texture, and reduced-motion CSS behavior.
- [ ] Make `app/page.tsx` render the portfolio client component from the route boundary.
- [ ] Manually compare the project names, descriptions, screenshot filenames, and repository URLs with the approved spec. Do not run automated checks.

### Task 2: Featured presentation, archive, and interactions

**Files:**
- Create: `components/portfolio/portfolio.tsx`
- Consume: `lib/portfolio-data.ts`
- Reuse: `components/ui/button.tsx`, `components/ui/badge.tsx`, `components/ui/dialog.tsx`

**Produces:** A responsive, accessible showcase with differentiated featured compositions, a compact archive, a theme control, the TAVVI version selector, and a navigable screenshot viewer.

- [ ] Build a sticky editorial header, Showcase masthead, project section anchors, concise project taxonomy, and restrained footer.
- [ ] Render TAVVI as one case with separate Legacy and App panels; show the Legacy gallery only in its version and a clearly labeled typographic panel for the App repository.
- [ ] Render Suite, EHFI, and Petshop as image-led cases, using all supplied screenshots in their respective galleries.
- [ ] Render the eight archive projects with one-line descriptions and direct GitHub links.
- [ ] Add image buttons using Next.js `Image`, intrinsic dimensions, `sizes`, alt text, and a shared shadcn Dialog viewer with previous/next/close controls.
- [ ] Add differentiated Motion entrance and state transitions for the masthead, cases, TAVVI version panel, image viewer, and archive; disable nonessential movement under reduced motion.
- [ ] Add an accessible light/dark theme control and visible interaction/focus states.
- [ ] Manually review the narrow and wide layout, theme variants, project/link mapping, keyboard interactions, and reduced-motion branch. Do not run automated checks.

### Task 3: Vercel root routing, 404, and discovery metadata

**Files:**
- Create: `vercel.json`
- Create: `lib/site.ts`
- Create: `lib/structured-data.ts`
- Create: `app/not-found.tsx`
- Create: `app/robots.ts`
- Create: `app/sitemap.ts`
- Create: `components/not-found/not-found-experience.tsx`
- Create: `components/not-found/not-found-experience.module.css`
- Create: `public/llms.txt`
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Modify: `README.md`
- Modify: the Vercel project's Framework Preset

**Interfaces:**
- Consumes: `featuredProjects`, `tavviVersions`, and `archiveProjects` from `lib/portfolio-data.ts`.
- Produces: `siteUrl` from `lib/site.ts`; server-renderable JSON-LD from `lib/structured-data.ts`; root not-found UI; generated `/robots.txt` and `/sitemap.xml`; and static `/llms.txt`.

- [ ] Set `framework` to `nextjs` in root `vercel.json`; keep the Next.js build and output behavior as defaults.
- [ ] Centralize the canonical origin as `https://showcase-five-red.vercel.app`; update root metadata with canonical, locale, social, and crawler directives.
- [ ] Add a `CollectionPage`/`ItemList` JSON-LD graph from factual portfolio data and escape `<` before embedding it in the root page.
- [ ] Add `app/robots.ts` with public crawling and the canonical sitemap URL; add `app/sitemap.ts` with only the home page.
- [ ] Add `public/llms.txt` with concise page/section descriptions and repository links, without a name, role, contact details, or invented claims.
- [ ] Add a responsive `app/not-found.tsx` that reuses the root theme and a dedicated client component; provide links to `/` and `/#projects`.
- [ ] Animate the 404 digits, copy, orbit, and actions with different Motion timings; honor reduced motion, keyboard use, and visible focus.
- [ ] Update README instructions to reflect the verified Vercel preset and discovery files.
- [ ] Set the Vercel Framework Preset to Next.js, leave Root Directory at the repository root, and keep default build/output settings.
- [ ] Publish the scoped changes to the connected production branch, wait for the deployment to become Ready, and manually open `/`, an unknown path, `/robots.txt`, `/sitemap.xml`, and `/llms.txt`. Do not run banned CLI commands or automated checks.

