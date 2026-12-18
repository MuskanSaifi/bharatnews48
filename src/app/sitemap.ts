import type { MetadataRoute } from "next";
import { CITIES, cmsPath, STATES } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";
import { sitemapContent } from "@/server/queries";

export const dynamic = "force-dynamic";

const SECTIONS = ["/", "/latest", "/breaking", "/videos", "/live", "/gallery", "/podcast", "/states", "/cities"];

function row(path: string, lastModified?: Date | string | null, priority = 0.8): MetadataRoute.Sitemap[number] {
  const date = lastModified ? new Date(lastModified) : new Date();
  return {
    url: absoluteUrl(path),
    lastModified: Number.isNaN(date.getTime()) ? new Date() : date,
    changeFrequency: path === "/" ? "hourly" : path.startsWith("/news/") ? "daily" : "weekly",
    priority,
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const items = new Map<string, MetadataRoute.Sitemap[number]>();
  const add = (path: string, lastModified?: Date | string | null, priority = 0.8) => {
    if (!path) return;
    const item = row(path, lastModified, priority);
    if (!items.has(item.url)) items.set(item.url, item);
  };

  for (const path of SECTIONS) add(path, now, path === "/" ? 1 : 0.8);

  try {
    const data = await sitemapContent();
    for (const category of data.categories) if (category.slug) add(`/category/${category.slug}`, category.updatedAt, 0.8);
    for (const page of data.pages) if (page.slug) add(cmsPath(page.slug), page.updatedAt, 0.8);
    for (const state of STATES) add(`/state/${state.slug}`, now, 0.6);
    for (const city of CITIES) add(`/city/${city.slug}`, now, 0.6);
    for (const state of data.states) add(`/state/${state.slug}`, now, 0.6);
    for (const city of data.cities) add(`/city/${city.slug}`, now, 0.6);
    for (const author of data.authors) if (author.slug) add(`/author/${author.slug}`, author.updatedAt, 0.6);
    for (const podcast of data.podcasts) if (podcast.id) add(`/podcast/${podcast.id}`, podcast.updatedAt, 0.7);
    const tags = new Set<string>();
    for (const article of data.articles) {
      if (!article.slug) continue;
      add(`/news/${article.slug}`, article.updatedAt || article.publishedAt, 0.8);
      for (const tag of article.tags) tags.add(tag);
    }
    for (const tag of tags) add(`/tag/${encodeURIComponent(tag)}`, now, 0.5);
  } catch {
    return SECTIONS.map((path) => row(path, now, path === "/" ? 1 : 0.8));
  }

  return [...items.values()];
}
