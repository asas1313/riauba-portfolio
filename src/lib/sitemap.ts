import { buildPageSeo } from "./seo.ts";

/**
 * Builds `/sitemap.xml`. URLs go through `buildPageSeo` so every entry is
 * exactly the canonical URL the page itself declares.
 */
export function buildSitemapXml(site: URL, paths: string[]): string {
  const urls = paths
    .map((path) => {
      const { canonical } = buildPageSeo(site, {
        title: "",
        description: "",
        path,
      });
      return `  <url><loc>${canonical}</loc></url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
