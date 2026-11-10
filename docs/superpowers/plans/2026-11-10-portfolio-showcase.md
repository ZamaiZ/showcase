# Portfolio Showcase Implementation Plan

> **For agentic workers:** Implement this plan natively in the current workspace. Steps use checkbox syntax for tracking.

**Goal:** Replace the Next.js starter with a polished, static Portuguese portfolio that presents four featured cases and a compact archive of eight projects.

**Architecture:** Keep the route and project metadata server-rendered. Place Motion, theme, TAVVI version selection, and the accessible screenshot viewer in one focused client component. Reuse local screenshot assets and existing shadcn Base UI primitives.

**Tech Stack:** Next.js 16.4.4 App Router, React 19, TypeScript, Tailwind CSS 4, shadcn Base UI, `motion` 14.12.0, Lucide React.

**Spec:** `docs/superpowers/specs/2026-11-10-portfolio-showcase-design.md`

## Global Constraints

- Keep all portfolio content local and static; add no backend, database, persistence, remote images, or dependencies.
- Set document language to `pt-BR`; all portfolio interface copy is in Portuguese.
- Show TAVVI Legacy and TAVVI App as two versions of one case; do not present Legacy screenshots as App screenshots.
- Exclude `adm`, `cli`, the showcase repo itself, job title, contact CTA, slogan, and invented bio.
- Respect `prefers-reduced-motion`, keyboard use, responsive layouts, semantic image alternatives, and visible focus.
- Follow workspace instructions: do not run Git, tests, typecheck, build, or lint. Do not add tests.

## Review Focus

- A narrow viewport must keep the project title, screenshots, archive, and controls readable without horizontal overflow.
- The viewer must preserve keyboard focus behavior and expose labeled previous, next, and close controls.
- Reduced-motion preferences must not hide content or leave transitions in an unfinished state.
- TAVVI App must remain visibly distinct from the Legacy screenshots, since no App screenshots are supplied.
- Archive and featured repository links must point to the intended public repositories and open safely in a new tab.
- Light and dark theme colors must preserve text, border, focus, and screenshot contrast.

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

- [ ] Build a sticky editorial header, typographic nameplate, project section anchors, concise project taxonomy, and restrained footer.
- [ ] Render TAVVI as one case with separate Legacy and App panels; show the Legacy gallery only in its version and a clearly labeled typographic panel for the App repository.
- [ ] Render Suite, EHFI, and Petshop as image-led cases, using all supplied screenshots in their respective galleries.
- [ ] Render the eight archive projects with one-line descriptions and direct GitHub links.
- [ ] Add image buttons using Next.js `Image`, intrinsic dimensions, `sizes`, alt text, and a shared shadcn Dialog viewer with previous/next/close controls.
- [ ] Add differentiated Motion entrance and state transitions for the nameplate, cases, TAVVI version panel, image viewer, and archive; disable nonessential movement under reduced motion.
- [ ] Add an accessible light/dark theme control and visible interaction/focus states.
- [ ] Manually review the narrow and wide layout, theme variants, project/link mapping, keyboard interactions, and reduced-motion branch. Do not run automated checks.
