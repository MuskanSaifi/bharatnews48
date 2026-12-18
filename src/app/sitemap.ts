import type { MetadataRoute } from "next";
import { cmsPath } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";
import { getCategories, getFooterPages, listLocations, sitemapArticles } from "@/server/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = [
    "",
    "/latest",
    "/breaking",
    "/videos",
    "/live",
    "/gallery",
    "/podcast",
    "/states",
    "/cities",
  ].map((path) => ({ url: absoluteUrl(path || "/"), lastModified: new Date() }));
  try {
    const [articles, categories, pages, states, cities] = await Promise.all([
      sitemapArticles(),
      getCategories(),
      getFooterPages(),
      listLocations("state"),
      listLocations("city"),
    ]);
    return [
      ...base,
      ...categories.map((category) => ({ url: absoluteUrl(`/category/${category.slug}`), lastModified: new Date() })),
      ...pages.map((page) => ({ url: absoluteUrl(cmsPath(page.slug)), lastModified: new Date() })),
      ...states.map((item) => ({ url: absoluteUrl(`/state/${item.slug}`) })),
      ...cities.map((item) => ({ url: absoluteUrl(`/city/${item.slug}`) })),
      ...articles.map((article) => ({
        url: absoluteUrl(`/news/${article.slug}`),
        lastModified: article.updatedAt || article.publishedAt || new Date(),
      })),
    ];
  } catch {
    return base;
  }
}
