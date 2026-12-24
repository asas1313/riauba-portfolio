import { expect, test } from "@playwright/test";

async function readSeoTags(page: import("@playwright/test").Page) {
  return page.evaluate(() => ({
    title: document.title,
    description:
      document
        .querySelector('meta[name="description"]')
        ?.getAttribute("content") ?? null,
    ogTitle:
      document
        .querySelector('meta[property="og:title"]')
        ?.getAttribute("content") ?? null,
    ogDescription:
      document
        .querySelector('meta[property="og:description"]')
        ?.getAttribute("content") ?? null,
    ogType:
      document
        .querySelector('meta[property="og:type"]')
        ?.getAttribute("content") ?? null,
    ogUrl:
      document
        .querySelector('meta[property="og:url"]')
        ?.getAttribute("content") ?? null,
    canonical:
      document.querySelector('link[rel="canonical"]')?.getAttribute("href") ??
      null,
  }));
}

test.describe("SEO metadata", () => {
  test("home page has complete, non-empty SEO tags with a matching canonical URL", async ({
    page,
  }) => {
    await page.goto("/");
    const seo = await readSeoTags(page);
    expect(seo.title).not.toBe("");
    expect(seo.description).toBeTruthy();
    expect(seo.ogTitle).toBeTruthy();
    expect(seo.ogDescription).toBeTruthy();
    expect(seo.ogType).toBe("website");
    expect(seo.ogUrl).toBeTruthy();
    expect(seo.canonical).toBe("https://riauba.org/");
  });

  test("home page meta description is a short, dedicated summary, not the full CV summary", async ({
    page,
  }) => {
    await page.goto("/");
    const seo = await readSeoTags(page);
    // Search engines typically truncate meta descriptions around 150-160
    // characters; the full multi-sentence CV summary (shown in the page
    // body) is far longer than that and must not be reused verbatim here.
    expect(seo.description?.length ?? 0).toBeLessThanOrEqual(160);
  });

  test("404 page has complete SEO tags with a matching canonical URL", async ({
    page,
  }) => {
    await page.goto("/does-not-exist");
    const seo = await readSeoTags(page);
    expect(seo.title).not.toBe("");
    expect(seo.description).toBeTruthy();
    expect(seo.canonical).toBe("https://riauba.org/404");
  });

  test("home and 404 pages have different titles", async ({ page }) => {
    await page.goto("/");
    const homeTitle = (await readSeoTags(page)).title;
    await page.goto("/does-not-exist");
    const notFoundTitle = (await readSeoTags(page)).title;
    expect(homeTitle).not.toBe(notFoundTitle);
  });
});

test.describe("social preview and discovery", () => {
  test("home page declares a large preview card and Person JSON-LD", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      "https://riauba.org/og-image.png",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(jsonLd ?? "")["@type"]).toBe("Person");
  });

  test("the preview image is a real 1200x630 PNG", async ({ request }) => {
    const response = await request.get("/og-image.png");
    expect(response.ok()).toBe(true);
    const png = await response.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });

  test("sitemap lists the CV page and leaves out print-only pages", async ({
    request,
  }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("<loc>https://riauba.org/cv/</loc>");
    expect(xml).not.toContain("/cv/print");
    expect(xml).not.toContain("/og/");
  });
});
