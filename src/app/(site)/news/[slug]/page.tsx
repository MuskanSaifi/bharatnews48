import { notFound, permanentRedirect } from "next/navigation";
import { ArticleView } from "@/components/site/story";
import { approvedComments, getLang, getPublicArticle, getSettings, relatedArticles } from "@/server/queries";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = await getPublicArticle(slug);
  if (!found || "redirect" in found) return { title: "Story" };
  const article = found.article;
  const title = article.seoTitle || article.headline;
  const description = article.seoDescription || article.excerpt;
  const image = article.featuredImage?.url;
  return {
    title,
    description,
    keywords: article.focusKeyword ? [article.focusKeyword, ...article.tags] : article.tags,
    alternates: { canonical: article.canonicalUrl || `/news/${article.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/news/${article.slug}`,
      publishedTime: article.publishedAt || undefined,
      modifiedTime: article.updatedAt || article.publishedAt || undefined,
      authors: article.author ? [article.author.name] : undefined,
      section: article.category?.name,
      tags: article.tags,
      locale: article.language === "hi" ? "hi_IN" : "en_IN",
      images: image ? [{ url: image, alt: article.featuredImage?.alt || article.headline }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
    authors: article.author ? [{ name: article.author.name }] : undefined,
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = await getPublicArticle(slug);
  if (!found) notFound();
  if ("redirect" in found) permanentRedirect(found.redirect);
  const article = found.article;
  const [settings, lang, related, comments] = await Promise.all([
    getSettings(),
    getLang(),
    relatedArticles(article),
    approvedComments(article.id),
  ]);
  return <ArticleView article={article} related={related} comments={comments} settings={settings} lang={lang} />;
}

export const dynamicParams = true;
