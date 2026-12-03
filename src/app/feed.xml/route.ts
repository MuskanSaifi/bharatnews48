import { absoluteUrl } from "@/lib/utils";
import { getSettings, sitemapArticles } from "@/server/queries";

export const dynamic = "force-dynamic";

function xml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function GET() {
  const settings = await getSettings();
  let articles: { slug?: string; headline?: string; excerpt?: string; publishedAt?: Date }[] = [];
  try {
    articles = (await sitemapArticles()).slice(0, 50);
  } catch {
    articles = [];
  }
  const items = articles
    .map((article) => `<item><title>${xml(String(article.headline || ""))}</title><link>${xml(absoluteUrl(`/news/${article.slug}`))}</link><pubDate>${article.publishedAt ? new Date(article.publishedAt).toUTCString() : ""}</pubDate><description>${xml(String(article.excerpt || ""))}</description></item>`)
    .join("");
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(settings.siteName)}</title><link>${xml(absoluteUrl("/"))}</link><description>${xml(settings.seo.description)}</description>${items}</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
