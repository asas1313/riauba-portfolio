import { describe, expect, it } from "vitest";
import { buildSitemapXml } from "../../src/lib/sitemap.ts";

describe("buildSitemapXml", () => {
  it("lists each path as its canonical absolute URL", () => {
    const xml = buildSitemapXml(new URL("https://riauba.org/"), ["/", "/cv"]);
    expect(xml).toContain("<loc>https://riauba.org/</loc>");
    expect(xml).toContain("<loc>https://riauba.org/cv/</loc>");
  });
});
