// Regression test for review 1's BLOCKER 1: `astro build` run twice in a
// row against unchanged real TODO content (content/projects/atsidek.md and
// payments-migration.md both have a real top-level TODO paragraph) must
// warn about both files on *every* run, not just the first one against a
// cold content-layer cache. See src/lib/markdown-todo.ts's "Cache-
// independent warning" header comment and ADR-0003's Addendum for the full
// investigation. This spawns the real `astro` CLI rather than only
// exercising `warnAboutTodoParagraphsInFiles` directly, so it would have
// caught the original bug (which was in how/when astro.config.mjs invoked
// the warning, not in the pure functions themselves).
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = fileURLToPath(new URL("../../", import.meta.url));

function runAstroBuild(): string {
  // Spec 004, AC-1: `astro build` now requires SITE_URL (see
  // src/lib/site-url.ts). This test spawns the CLI directly, bypassing the
  // Makefile's `build` target default, so it must supply the same default
  // itself to keep exercising its own, unrelated TODO-warning assertion.
  return execFileSync("npx", ["astro", "build"], {
    cwd: repoRoot,
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, SITE_URL: "https://riauba.org" },
  }).toString();
}

describe("astro build TODO warning (AC-5) across repeated builds", () => {
  it("warns about both real TODO-marked project files on a first build, and again on an immediately-following second build with an unchanged, warm content-layer cache", () => {
    const firstRun = runAstroBuild();
    expect(firstRun).toContain("atsidek.md");
    expect(firstRun).toContain("payments-migration.md");
    expect(firstRun).toMatch(/markdown-todo: omitted 1 TODO-marked/);

    const secondRun = runAstroBuild();
    expect(secondRun).toContain("atsidek.md");
    expect(secondRun).toContain("payments-migration.md");
    expect(secondRun).toMatch(/markdown-todo: omitted 1 TODO-marked/);
  }, 60_000);

  // Spec 006, AC-4: content/projects/forex-agent.md has its own real
  // top-level `TODO (Andrius): ...` paragraph (same pattern as atsidek.md
  // and payments-migration.md above) and must get the exact same warning
  // treatment -- once per build, regardless of a warm content-layer cache.
  it("warns about forex-agent.md's TODO-marked paragraph too, on both a first and a second, cache-warm build (spec 006, AC-4)", () => {
    const firstRun = runAstroBuild();
    expect(firstRun).toContain("forex-agent.md");
    expect(firstRun).toMatch(/markdown-todo: omitted 1 TODO-marked/);

    const secondRun = runAstroBuild();
    expect(secondRun).toContain("forex-agent.md");
    expect(secondRun).toMatch(/markdown-todo: omitted 1 TODO-marked/);
  }, 60_000);
});
