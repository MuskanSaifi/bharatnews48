import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const base = absoluteUrl("/");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/login", "/register", "/auth", "/search"] }],
    sitemap: [`${base}/sitemap.xml`, `${base}/news-sitemap.xml`],
    host: base,
  };
}
