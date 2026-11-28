# 006 – Forex Agent project entry

Status: Draft · Owner: Andrius · Date: 2026-11-27

## Goal
A recruiter browsing the portfolio can find, open and try the "forex-agent" FX trading demo,
understanding at a glance that it is an early-stage Java/Spring Boot project built with Andrius'
agentic (claude-factory) delivery pipeline, and can log into the live demo immediately without
asking for credentials.

## Context
The portfolio already lists four projects (`content/projects/*.md`): Atsidėk, the AI delivery
pipeline, the homelab, and the payments-migration case study. Each is one Markdown file validated
against `projectSchema` (`src/content.config.ts`) and rendered by `src/pages/projects/[slug].astro`
(detail page) and `ProjectCard.astro` (catalog card).

Forex-agent is a new, separate Java/Spring Boot project: an automated FX trading agent, currently at
v0.0.1-SNAPSHOT, deployed to `https://forex-agent.riaubyne.eu/` behind Cloudflare Tunnel on the
homelab. It only runs in DEMO trading mode (no real money, no live broker connection yet). Today the
working part is a dashboard showing app status (trading mode, uptime, versions, build info); broker
connection, trading strategies and market data are planned but not built.

The demo is protected by a single shared login (`admin` / `admin`) that is public by design — anyone
with the link can use it — so it must be displayed on the page, not treated as a secret to redact.

Existing mechanisms this spec reuses (no new mechanism needed):
- `links.repo` / `links.docs` support an explicit `"TODO"` string value, which
  `getVisibleProjectLinks` (`src/lib/project-links.ts`) drops unconditionally (dev and build) — this
  is the established way to omit a link that may be filled in later, as opposed to `null` for a link
  that will never exist.
- A Markdown body paragraph starting with `TODO` is stripped from production builds only
  (`src/lib/markdown-todo.ts`), matching how `atsidek.md` and `payments-migration.md` already mark
  content Andrius still owes.

## Decisions (resolved with Andrius before writing ACs)
1. **Demo-login box**: plain Markdown text in the project body (a bold-led paragraph right after the
   intro), not a new schema field or page component. No change to `projectSchema` or `[slug].astro`.
2. **Catalog position**: `order: 5`, `featured: false` — appended after the payments-migration case
   study (4), at the end of the catalog and absent from the homepage's featured list. Revised from an
   earlier draft (`order: 1.5`, `featured: true`, between Atsidėk and the AI delivery pipeline):
   Andrius does not want an early-stage, v0.0.1-SNAPSHOT demo appearing ahead of the established
   projects. No existing project's `order` value is renumbered.
3. **`links.repo` and `links.docs`**: both `"TODO"` — not published yet, but expected to be filled in
   later (not permanently absent), consistent with how other TODO-marked links behave.
4. **Status value**: `"active"` (already a value the free-form `status` field uses, on
   `ai-delivery-pipeline.md`), not `"live"` — the product itself isn't live/production, only the demo
   dashboard is.
5. **Roadmap wording**: the three planned capabilities (broker connection, trading strategies, market
   data) appear as a short bulleted "Coming soon" list in the body, visually separated from what
   already works.
6. **Claude-factory pipeline stack tag**: reuse the exact label `"Claude Code"` from
   `ai-delivery-pipeline.md`'s own `stack` array for the agentic-pipeline reference, rather than
   coining a new label (e.g. "Claude Factory") — two distinct labels for the same pipeline would
   fragment `/projects/tag/<slug>` into two pages for what is really one tag.
7. **Accessibility test coverage**: `/projects/forex-agent` is added to
   `tests/e2e/accessibility.spec.ts`'s hardcoded `paths` array for a direct, page-specific axe
   assertion, rather than relying only on the shared-template argument (same `[slug].astro`/
   `.project-link-button` already proven axe-clean on `/projects/atsidek`). This is a one-line
   addition to that test file, in addition to the `realProjectFiles` line in
   `tests/unit/projects.test.ts` — see the revised Constraints section.

## User stories
- As a recruiter/hiring manager, I want to see forex-agent in the project catalog with an honest
  "early-stage" signal, so that I can judge it as a live-in-progress demo, not a finished product.
- As a recruiter, I want a visible demo login on the project page, so that I can open the live app and
  try it without contacting Andrius first.
- As Andrius, I want unfinished fields (repo, docs) hidden from the published site automatically, so
  that I never have to remember to redact placeholder text before a deploy.

## Acceptance criteria
- **AC-1** Given `content/projects/forex-agent.md` exists with valid frontmatter (`order: 5`,
  `featured: false`), when the site is built, then forex-agent appears last on `/projects` (after the
  payments-migration case study) and does **not** appear in the homepage's featured list.
- **AC-2** Given a visitor opens `/projects/forex-agent`, when the page renders, then it shows a
  "Live" link to `https://forex-agent.riaubyne.eu/` and, in the body, the text "Demo login: admin /
  admin" presented as a shared public demo account (not phrased or styled as a secret).
- **AC-3** Given `links.repo` and `links.docs` are both `"TODO"` in the frontmatter, when
  `getVisibleProjectLinks` runs (in `astro dev` or `astro build`), then neither a "Repo" nor a "Docs"
  button is rendered on the detail page.
- **AC-4** Given the body contains a paragraph starting with the word `TODO`, when a production build
  (`astro build`) runs, then that paragraph is omitted from the rendered page; the same build emits
  exactly one "TODO-marked paragraph" warning for `forex-agent.md`, same as it already does for
  `atsidek.md` and `payments-migration.md`.
- **AC-5** Given the new file's frontmatter, when `projectSchema.parse` runs against it, then
  validation succeeds (title, tagline, non-empty status, numeric order, boolean featured, the three
  links, and a non-empty stack array).
- **AC-6** Given the catalog now has five projects, when `make test` runs, then
  `tests/unit/projects.test.ts`'s `realProjectFiles` list (and any other test that enumerates project
  files by name) includes `forex-agent.md`, and the full suite passes.
- **AC-7** Given the project detail and catalog pages, including `/projects/forex-agent` itself (added
  to `tests/e2e/accessibility.spec.ts`'s `paths` array per decision 7), when Playwright's axe scan runs
  against them, then there are zero accessibility violations, and when the CSP test
  (`tests/e2e/csp.spec.ts`) runs, then it passes unchanged — the external demo link is a plain
  `<a href>`, no script, iframe, or new third-party request is added.
- **AC-8** Given the stack/content lists Java, Spring Boot and the claude-factory pipeline, when the
  body copy is read, then it names the backend stack and the agentic delivery pipeline explicitly,
  while stating plainly that broker connection, trading strategies and market data are not yet built.

## Non-goals
- No new reusable "demo credentials" schema field or UI component (decision 1) — revisit only if a
  second project needs the same box.
- No change to `projectSchema`, `[slug].astro`, `ProjectCard.astro`, or any shared library file.
- No renumbering of the four existing projects' `order` values.
- No real broker integration, trading strategy, or market-data feature — this spec only documents the
  catalog entry for the existing demo.
- Repo URL, docs URL, build/deploy dates, and any usage metrics are not invented; they stay `null`/
  `"TODO"`/absent until Andrius supplies them.

## Non-functional requirements
- Performance: adding one Markdown file must not push total page weight over the 300 KB budget or
  drop Lighthouse below 95 in any category (no new assets, fonts, or scripts).
- Security / privacy: no third-party requests added; CSP stays as strict as today's; the shared demo
  credentials are not treated as a secret (no env var, no redaction) since they are intentionally
  public.
- Accessibility: WCAG 2.2 AA, zero axe violations on the new page, same as every existing project
  page.
- Compatibility: none beyond what the existing Astro static pages already support.

## Constraints
- Content-only change plus two one-line test-fixture additions: `"forex-agent.md"` in
  `tests/unit/projects.test.ts`'s `realProjectFiles` array (AC-5/AC-6), and
  `/projects/forex-agent` in `tests/e2e/accessibility.spec.ts`'s `paths` array (AC-7, decision 7) —
  plus the new e2e assertions for AC-2/AC-3/AC-4 in `tests/e2e/projects.spec.ts`. No schema,
  component, or shared-library file should need to change.
- Facts are limited to what Andrius provided in this request; repo URL, docs URL, dates and metrics
  are never guessed.
- Must follow the existing frontmatter shape and Markdown body style of
  `content/projects/ai-delivery-pipeline.md` and `content/projects/atsidek.md`.

## Open questions
- None outstanding — decisions 1–7 above resolve every point that was ambiguous in the original
  request, including the two amendments Andrius made after reviewing the first implementation plan
  (catalog position/featured flag, and accessibility test coverage).
