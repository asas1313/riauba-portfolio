import { describe, expect, it } from "vitest";
import { buildRobotsTxt } from "../../src/lib/robots.ts";

// Spec 004, AC-7: staging (and production while PROD_NOINDEX=true) must
// disallow everything in robots.txt; both environments otherwise allow it.
const site = new URL("https://riauba.org/");

describe("buildRobotsTxt", () => {
  it("disallows everything when noindex is true", () => {
    expect(buildRobotsTxt(true, site)).toBe("User-agent: *\nDisallow: /\n");
  });

  it("allows everything and points at the sitemap when noindex is false", () => {
    expect(buildRobotsTxt(false, site)).toBe(
      "User-agent: *\nAllow: /\n\nSitemap: https://riauba.org/sitemap.xml\n",
    );
  });
});
