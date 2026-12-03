import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/site/story";
import { requireStaffPage } from "@/server/guard";
import { getLang, getPreviewArticle, getSettings, relatedArticles } from "@/server/queries";

export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const access = await requireStaffPage(["news.view", "news.view.own", "news.seo"]);
  if (access.forbidden) notFound();
  const article = await getPreviewArticle((await params).id);
  if (!article) notFound();
  if (access.user.role === "reporter") {
    const { adminArticle } = await import("@/server/queries");
    const record = await adminArticle(article.id);
    if (!record || record.authorId !== access.user.id) notFound();
  }
  const [settings, lang, related] = await Promise.all([getSettings(), getLang(), relatedArticles(article)]);
  return (
    <div className="bg-paper">
      <ArticleView article={article} related={related} comments={[]} settings={settings} lang={lang} preview />
    </div>
  );
}
