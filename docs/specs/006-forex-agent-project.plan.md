# 006 – Forex Agent project entry: implementation plan

Status: Approved (gate 1, 2026-11-27, with amendments) · Spec: `docs/specs/006-forex-agent-project.md`

## Summary
Add one new Markdown content file, `content/projects/forex-agent.md`, describing the
early-stage Java/Spring Boot FX trading demo, following the exact frontmatter shape of
`content/projects/ai-delivery-pipeline.md` (`projectSchema` in `src/content.config.ts`
is unchanged). `order: 5`, `featured: false` place it last in the catalog and off the
homepage's featured list — an early-stage demo, deliberately not shown ahead of the
established projects. The body is plain Markdown: an intro paragraph, a bold-led "Demo
login: admin / admin" paragraph, a short "Coming soon" bullet list for unbuilt features,
and a trailing `TODO (Andrius): ...` paragraph that production builds already know how
to strip (`src/lib/markdown-todo.ts`). `links.repo` and `links.docs` are the string
`"TODO"`, which `getVisibleProjectLinks` (`src/lib/project-links.ts`) already drops
unconditionally, so no "Repo"/"Docs" button renders. The claude-factory pipeline is
tagged with the exact label `"Claude Code"`, reused from `ai-delivery-pipeline.md`'s own
`stack` array, so the two projects share one `/projects/tag/claude-code` page instead of
fragmenting into two near-duplicate tags. Test-suite changes are two one-line fixture
additions — `"forex-agent.md"` in `tests/unit/projects.test.ts`'s `realProjectFiles`, and
`/projects/forex-agent` in `tests/e2e/accessibility.spec.ts`'s `paths` (decision 7,
gate-1 amendment) — plus new e2e assertions in `tests/e2e/projects.spec.ts`. No schema,
component, shared-library, or ADR change is needed — every mechanism this spec relies on
already exists and is already tested.

## Acceptance criteria → tests

| AC | Criterion (short) | Proven by |
|----|---|---|
| AC-1 | `order: 5`, `featured: false` place forex-agent last on `/projects` (after payments-migration) and absent from the homepage featured list | Existing `getAllProjectsSorted`/`getFeaturedProjectsSorted` unit tests in `tests/unit/projects.test.ts` already assert ascending-`order` sort and the `featured` filter with synthetic fixtures; no new unit test needed since both functions are value-agnostic. Real-content proof: existing e2e test `tests/e2e/projects.spec.ts` "`/projects` lists every real project, ordered by `order`" (reads `allProjects` from `readAllProjectsSorted()` off the real content collection — picks up forex-agent at the end automatically, no hardcoded list) plus the existing homepage featured-list e2e test, which will *not* include forex-agent since `featured: false`. |
| AC-2 | `/projects/forex-agent` shows a "Live" link to `https://forex-agent.riaubyne.eu/` and body text "Demo login: admin / admin" styled as a public demo account | New e2e test in `tests/e2e/projects.spec.ts` (new `describe` block for forex-agent): assert `.project-link-button` with `href="https://forex-agent.riaubyne.eu/"` and label "Live"; assert `main` text contains "Demo login: admin / admin" rendered as a `<p>`/`<strong>`, not inside a `<code>`/secret-styled element. |
| AC-3 | `links.repo`/`links.docs` both `"TODO"` → no "Repo"/"Docs" button | Existing unit coverage: `src/lib/project-links.ts`'s own test suite (`tests/unit/project-links.test.ts`, confirmed present via its `isTodoMarked`/`getVisibleProjectLinks` behaviour) already proves TODO-marked links are dropped with synthetic fixtures — no new unit test needed. Real-content proof: new e2e assertion in the forex-agent `describe` block — `readVisibleProjectLinkKinds(forexAgent.links)` equals `["live"]`, and `.project-link-button` count on the page is 1. |
| AC-4 | Body paragraph starting `TODO` omitted from production build; exactly one "TODO-marked paragraph" warning logged for `forex-agent.md` | Existing unit coverage already exercises the stripping/warning logic generically (`isTodoParagraph`, `countTopLevelTodoParagraphsInMarkdownBody`, `warnAboutTodoParagraphsInFiles` in whatever test file covers `src/lib/markdown-todo.ts`) — adding the TODO paragraph to `forex-agent.md`'s real body is covered by the *existing* e2e test "`atsidek` and `payments-migration` never render the literal text TODO in `<main>`" in `tests/e2e/projects.spec.ts`, extended to include `"forex-agent"` in its `for (const id of [...])` list. The per-build warning count is not currently asserted per-file anywhere in the e2e suite for the other two TODO-marked files either, so no new assertion is added for forex-agent beyond parity with that existing pattern. |
| AC-5 | `projectSchema.parse` succeeds against the new frontmatter | Existing parametrised unit test in `tests/unit/projects.test.ts` — `it.each(realProjectFiles)("accepts the real frontmatter of %s", ...)` — once `"forex-agent.md"` is added to `realProjectFiles` (same mechanism task below). |
| AC-6 | `realProjectFiles` (and any other test enumerating project files by name) includes `forex-agent.md`; full suite passes | Task 2: edit `tests/unit/projects.test.ts` line ~22. Proven by `make test` passing. Confirmed (see Design decisions) that `tests/e2e/projects.spec.ts` and `csp.spec.ts` derive their project lists dynamically from the real content collection via `tests/e2e/helpers/content.ts`. `accessibility.spec.ts`'s `paths` array is hand-maintained, not derived — Task 6 adds `/projects/forex-agent` to it directly (decision 7, gate-1 amendment), so this AC's "any other test enumerating project files" now also covers that array explicitly rather than treating it as out of scope. |
| AC-7 | Zero axe violations on detail/catalog pages, including `/projects/forex-agent` directly; CSP test passes unchanged | Task 6 adds `/projects/forex-agent` to `tests/e2e/accessibility.spec.ts`'s `paths` array for a direct, page-specific axe scan (no longer relying only on the shared-template argument — see Design decisions). `tests/e2e/csp.spec.ts` scans `/`, `/cv`, `/projects` unchanged — these already include the catalog page showing the forex-agent card; no new script/iframe/third-party request is added anywhere, so the CSP header computation and violation-listener behaviour are unaffected. |
| AC-8 | Body names Java, Spring Boot, claude-factory pipeline explicitly; states broker connection/strategies/market data are not yet built | Manual content review against the written file (plain prose, not independently unit-testable) + the "Coming soon" bullet list itself is the mechanism that states what's not built — same pattern as `ai-delivery-pipeline.md`'s and `atsidek.md`'s prose. No dedicated automated test; covered incidentally by AC-2's e2e assertion rendering the body as real HTML and by `getAllTagSlugs`/stack-tag e2e tests if "Java"/"Spring Boot" are added to the `stack` array (recommended — see Tasks). |

## Tasks
1. **Create `content/projects/forex-agent.md`** with frontmatter (`title`, `tagline`,
   `status: "active"`, `order: 5`, `featured: false`,
   `links: { live: "https://forex-agent.riaubyne.eu/", docs: "TODO", repo: "TODO" }`,
   `stack` including at least `"Java"`, `"Spring Boot"`, and the exact label
   `"Claude Code"` (reused from `ai-delivery-pipeline.md`, not a new label) for the
   claude-factory delivery pipeline) and body: intro paragraph (what it is, v0.0.1-SNAPSHOT,
   demo trading mode only) → bold-led "**Demo login:** admin / admin" paragraph → "Coming
   soon" bullet list (broker connection, trading strategies, market data) → trailing
   `TODO (Andrius): ...` paragraph for whatever Andrius still owes (e.g. repo/docs URLs).
   Files: `content/projects/forex-agent.md` (new).
2. **Add `"forex-agent.md"` to `realProjectFiles`** in `tests/unit/projects.test.ts`
   (alphabetical position, between `"atsidek.md"` and `"homelab.md"`, matching the
   array's existing alphabetical order). Files: `tests/unit/projects.test.ts`.
3. **Extend `tests/e2e/projects.spec.ts`** with a new `describe` block for forex-agent
   covering AC-2/AC-3 (Live button present and correct URL, Repo/Docs buttons absent,
   "Demo login: admin / admin" text visible and not styled as a secret) and add
   `"forex-agent"` to the existing TODO-stripping test's `for (const id of [...])` list
   (AC-4). Files: `tests/e2e/projects.spec.ts`.
4. **Run `make test`, `make e2e`, `make lint`, `make security`** and fix anything that
   fails (e.g. Prettier formatting of the new Markdown/YAML frontmatter, any linter
   rule on trailing whitespace). Files: none beyond the above, unless a tool
   auto-formats `forex-agent.md`.
5. **Manual content review against AC-8** — re-read the written `forex-agent.md` body
   and confirm it explicitly names Java, Spring Boot and the claude-factory pipeline,
   and explicitly states broker connection/strategies/market data are not yet built,
   before committing. No file changes beyond task 1 if task 1 was done correctly.
6. **Add `/projects/forex-agent` to `tests/e2e/accessibility.spec.ts`'s `paths` array**
   (gate-1 decision — see Open questions) for a direct, page-specific axe assertion.
   Files: `tests/e2e/accessibility.spec.ts`.

Each task is small enough for one commit; suggested commit sequence is tasks 1+2
together (content + required fixture update, since AC-5/AC-6 need both to pass
`make test`), then task 3+6 as a second commit (test-only), task 4/5 as verification
folded into whichever commit they catch issues in.

## Design decisions
- **No schema change.** `projectSchema` (`src/content.config.ts`) already accepts
  everything this spec needs: free-form `status` string, numeric `order` (fractional
  values like `1.5` are valid JS/Zod numbers, no integer constraint in the schema), and
  nullable-or-string `links`. Confirmed by reading the schema directly.
- **No new library/component code.** `getVisibleProjectLinks` (`src/lib/project-links.ts`)
  and the TODO-paragraph stripping pipeline (`src/lib/markdown-todo.ts`,
  wired into `astro.config.mjs` per ADR-0003) already implement exactly decisions 1, 3
  and 5 from the spec. Confirmed by reading both files' existing docstrings/tests,
  which were written generically (not scoped to the four current files) and already
  cover TODO-marked links and TODO-led paragraphs as a general mechanism.
- **No new ADR.** This change introduces no new dependency, data model, or external
  service — `https://forex-agent.riaubyne.eu/` is just a URL string in an existing
  `links.live` field, identical in kind to `atsidek.md`'s `links.live`. ADR-0001
  (content loading) and ADR-0003 (TODO stripping) already cover the mechanisms this
  file exercises.
- **`order: 5`, `featured: false` is a plain append, not an insertion.** Gate-1
  amendment: Andrius does not want an early-stage, v0.0.1-SNAPSHOT demo outranking the
  established projects, so forex-agent sorts after `payments-migration.md` (4) and is
  excluded from the homepage's featured list. No renumbering of any existing file's
  `order` needed either way.
- **`realProjectFiles` and `accessibility.spec.ts`'s `paths` both stay hand-maintained
  arrays.** The spec's AC-6/AC-7 wording and Constraints section treat two one-line
  additions (Tasks 2 and 6) as the expected, minimal mechanism — not a defect to fix by
  making either test enumerate the content collection dynamically. Making `paths`
  content-collection-driven like `projects.spec.ts` already is would be a separate,
  unrequested refactor of an existing test fixture's design.
- **Stack tag for the claude-factory pipeline reuses `ai-delivery-pipeline.md`'s exact
  label, `"Claude Code"`.** Gate-1 amendment: a different label (e.g. "Claude Factory")
  would slugify to a different `/projects/tag/<slug>` route, splitting what is
  conceptually one tag into two near-duplicate tag pages. `"Java"`/`"Spring Boot"` are
  added to `stack` too, for consistency with every other project file (whose `stack`
  entries double as `/projects/tag/<slug>` filters) and because AC-8 names them in body
  prose anyway.

## Risks
- **`tests/e2e/accessibility.spec.ts`'s `paths` array does not auto-discover new
  project pages in general** — only `/projects/atsidek` is in that list today, not
  every project detail page (`/projects/homelab`, `/projects/payments-migration`, and
  `/projects/ai-delivery-pipeline` are *not* in it either). Resolved for forex-agent by
  Task 6 (decision 7, gate-1 amendment): `/projects/forex-agent` is added explicitly for
  a direct, page-specific axe proof, rather than relying on the shared-template
  argument alone. The underlying gap for the three pre-existing, un-scanned project
  pages is pre-existing and out of this spec's scope — not introduced or worsened here.
- **`satteri`'s TODO-paragraph detection is whole-top-level-paragraph only** (per
  `markdown-todo.ts`'s documented limitation) — if Andrius later edits the trailing
  `TODO (Andrius): ...` paragraph to live inside the "Coming soon" bullet list instead
  of as its own top-level paragraph, it would silently stop being stripped. Mitigated
  by task 1 placing it as its own top-level paragraph, matching `atsidek.md`'s and
  `payments-migration.md`'s existing pattern exactly.

## Open questions
None outstanding. Two amendments were made at gate 1 and are reflected throughout this
plan (Summary, AC-1/AC-6/AC-7, Task 1/Task 6, Design decisions, Risks):
1. `order: 5`, `featured: false` (was `order: 1.5`, `featured: true`) — forex-agent is
   appended after the existing four projects and excluded from the homepage featured
   list, rather than inserted among them.
2. `/projects/forex-agent` is added to `tests/e2e/accessibility.spec.ts`'s `paths`
   array (Task 6) for a direct, page-specific axe assertion.
