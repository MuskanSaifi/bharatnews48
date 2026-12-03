import { absoluteUrl } from "@/lib/utils";
import { getSettings, newsSitemapArticles } from "@/server/queries";

export const dynamic = "force-dynamic";

function xml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET() {
  const settings = await getSettings();
  let articles: { slug?: string; headline?: string; publishedAt?: Date; language?: string }[] = [];
  try {
    articles = await newsSitemapArticles();
  } catch {
    articles = [];
  }
  const urls = articles
    .map((article) => {
      const date = article.publishedAt ? new Date(article.publishedAt).toISOString() : new Date().toISOString();
      return `<url><loc>${xml(absoluteUrl(`/news/${article.slug}`))}</loc><news:news><news:publication><news:name>${xml(settings.siteName)}</news:name><news:language>${article.language === "en" ? "en" : "hi"}</news:language></news:publication><news:publication_date>${date}</news:publication_date><news:title>${xml(article.headline || "")}</news:title></news:news></url>`;
    })
    .join("");
  const body = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}</urlset>`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
