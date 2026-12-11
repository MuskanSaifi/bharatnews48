import Link from "next/link";
import { cmsPath } from "@/lib/constants";
import { t } from "@/lib/i18n";
import type { ArticleFull, CommentDTO, Language, SettingsDTO } from "@/lib/types";
import { absoluteUrl, categoryLabel, formatDate, headlineFont, safeStream, timeAgo } from "@/lib/utils";
import { AdSlot } from "@/components/site/ads";
import { ShareBar, ViewBeacon } from "@/components/site/client";
import { CommentForm } from "@/components/site/forms";
import { Breadcrumbs, JsonLd, NewsCard } from "@/components/site/parts";
import type { ArticleCard } from "@/lib/types";

export function ArticleView({
  article,
  related,
  comments,
  settings,
  lang,
  preview = false,
}: {
  article: ArticleFull;
  related: ArticleCard[];
  comments: { id: string; name: string; body: string; createdAt: string }[];
  settings: SettingsDTO;
  lang: Language;
  preview?: boolean;
}) {
  const stream = article.videoUrl ? safeStream(article.videoUrl) : null;
  const canonical = article.canonicalUrl || absoluteUrl(`/news/${article.slug}`);
  const image = article.featuredImage?.url ? absoluteUrl(article.featuredImage.url) : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    description: article.seoDescription || article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    inLanguage: article.language,
    articleSection: article.category?.name,
    keywords: article.tags.join(", "),
    url: canonical,
    mainEntityOfPage: canonical,
    image: image ? [image] : undefined,
    author: article.author ? { "@type": "Person", name: article.author.name, url: article.author.slug ? absoluteUrl(`/author/${article.author.slug}`) : undefined } : undefined,
    publisher: {
      "@type": "Organization",
      name: settings.siteName,
      url: absoluteUrl("/"),
      ...(settings.logoUrl ? { logo: { "@type": "ImageObject", url: absoluteUrl(settings.logoUrl) } } : {}),
    },
  };
  const crumbs = [
    { name: t(lang, "home"), href: "/" },
    ...(article.category ? [{ name: categoryLabel(article.category, lang), href: `/category/${article.category.slug}` }] : []),
    { name: article.headline },
  ];
  return (
    <article className="mx-auto grid max-w-6xl gap-8 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      {preview ? null : <ViewBeacon path={`/news/${article.slug}`} articleId={article.id} />}
      <JsonLd data={jsonLd} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: item.href ? absoluteUrl(item.href) : undefined })) }} />
      <div>
        {preview && article.status !== "published" ? <p className="mb-4 rounded-lg border border-signal bg-[#fff1f1] px-4 py-3 text-sm font-semibold text-signal">This is only a preview. Readers cannot see it. Status is {(article.status || "draft").replace(/_/g, " ")}. Go back to the editor and press Publish now.</p> : null}
        {preview && article.status === "published" ? <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">This story is live on the website.</p> : null}
        <Breadcrumbs items={crumbs} />
        {article.category ? <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-signal uppercase">{categoryLabel(article.category, lang)}</p> : null}
        <h1 className={`mt-2 text-4xl leading-[1.12] md:text-5xl ${headlineFont(article.headline)}`}>{article.headline}</h1>
        {article.excerpt ? <p className="mt-4 text-xl leading-8 text-muted">{article.excerpt}</p> : null}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          {article.author ? <Link href={`/author/${article.author.slug}`} className="font-semibold text-ink">{article.author.name}</Link> : null}
          {article.publishedAt ? <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, lang)}</time> : null}
          {article.updatedAt && article.publishedAt && new Date(article.updatedAt).getTime() - new Date(article.publishedAt).getTime() > 120000 ? <span>{t(lang, "updated")} {formatDate(article.updatedAt, lang)}</span> : null}
          <span>{article.readingTime} {t(lang, "minRead")}</span>
        </div>
        <div className="mt-4"><ShareBar url={canonical} title={article.headline} /></div>
        <div className="my-6"><AdSlot placement="article_top" /></div>
        {article.featuredImage ? (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={article.featuredImage.url} alt={article.featuredImage.alt || article.headline} className="w-full" />
            {article.featuredImage.caption ? <figcaption className="mt-2 text-sm text-muted">{article.featuredImage.caption}</figcaption> : null}
          </figure>
        ) : null}
        {stream ? (
          <div className="my-6">
            {stream.kind === "youtube" ? <iframe title={article.headline} src={stream.src} className="aspect-video w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <video className="aspect-video w-full bg-black" controls src={stream.src} />}
          </div>
        ) : null}
        {article.publicCorrection ? <p className="my-4 border-l-4 border-signal bg-white px-4 py-3 text-sm"><strong>{t(lang, "correction")}: </strong>{article.publicCorrection}</p> : null}
        <div className="story mt-6 max-w-3xl" dangerouslySetInnerHTML={{ __html: article.content }} />
        <AdSlot placement="article_mid" />
        {article.gallery.length ? (
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {article.gallery.map((image) => (
              <figure key={image.url}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt={image.alt || article.headline} />
                {image.caption ? <figcaption className="text-sm text-muted">{image.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        ) : null}
        {article.tags.length ? (
          <ul className="mt-8 flex flex-wrap gap-2">
            {article.tags.map((tag) => <li key={tag}><Link className="bg-white px-3 py-1 text-sm" href={`/tag/${encodeURIComponent(tag)}`}>{tag}</Link></li>)}
          </ul>
        ) : null}
        {article.author ? (
          <div className="mt-8 flex gap-4 border border-line bg-card p-4">
            {article.author.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={article.author.photo} alt="" className="h-16 w-16 object-cover" />
            ) : null}
            <div>
              <Link href={`/author/${article.author.slug}`} className="font-serif text-2xl">{article.author.name}</Link>
              {article.author.designation ? <p className="text-sm text-signal">{article.author.designation}</p> : null}
              {article.author.bio ? <p className="mt-1 text-sm text-muted">{article.author.bio}</p> : null}
            </div>
          </div>
        ) : null}
        <section className="mt-10">
          <h2 className="font-serif text-3xl">{t(lang, "comments")}</h2>
          <CommentForm articleId={article.id} lang={lang} />
          <ul className="mt-6 space-y-4">
            {comments.map((comment) => (
              <li key={comment.id} className="border-b border-line pb-3">
                <p className="font-semibold">{comment.name}</p>
                <p className="text-sm text-muted">{timeAgo(comment.createdAt, lang)}</p>
                <p className="mt-1">{comment.body}</p>
              </li>
            ))}
          </ul>
        </section>
        <AdSlot placement="article_bottom" />
      </div>
      <aside>
        <h2 className="font-serif text-2xl">{t(lang, "related")}</h2>
        <div className="mt-4 space-y-5">{related.map((item) => <NewsCard key={item.id} article={item} lang={lang} size="sm" />)}</div>
        <p className="mt-8 text-sm"><Link href={cmsPath("corrections-policy")} className="text-signal">{lang === "hi" ? "सुधार नीति" : "Corrections policy"}</Link></p>
      </aside>
    </article>
  );
}

export type { CommentDTO };
