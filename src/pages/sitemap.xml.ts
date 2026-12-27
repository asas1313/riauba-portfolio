import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getAllTagSlugs } from "../lib/projects.ts";
import { buildSitemapXml } from "../lib/sitemap.ts";

// Indexable pages only: /404, /cv/print and /og are deliberately left out.
export const GET: APIRoute = async ({ site }) => {
  const projects = await getCollection("projects");
  const paths = [
    "/",
    "/cv",
    "/projects",
    "/how-this-site-was-built",
    ...projects.map((project) => `/projects/${project.id}`),
    ...getAllTagSlugs(projects).map((tag) => `/projects/tag/${tag.slug}`),
  ];
  return new Response(
    buildSitemapXml(site ?? new URL("https://riauba.org/"), paths),
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
