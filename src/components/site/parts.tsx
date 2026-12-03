import Link from "next/link";
import { categoryLabel, headlineFont, timeAgo } from "@/lib/utils";
import type { ArticleCard, Language } from "@/lib/types";
import { pageList } from "@/lib/utils";

export function NewsCard({
  article,
  lang,
  size = "md",
}: {
  article: ArticleCard;
  lang: Language;
  size?: "sm" | "md" | "lg";
}) {
  const titleClass = size === "lg" ? "text-3xl md:text-4xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <article className="group">
      <Link href={`/news/${article.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#ebe4da]">
          {article.featuredImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.featuredImage.url}
              alt={article.featuredImage.alt || article.headline}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full place-items-center font-serif text-4xl text-signal/30">48</div>
          )}
        </div>
        <div className="pt-3">
          {article.category ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-signal">{categoryLabel(article.category, lang)}</p>
          ) : null}
          <h3 className={`mt-1 text-ink group-hover:text-signal-dark ${headlineFont(article.headline)} ${titleClass} leading-snug`}>{article.headline}</h3>
          {size === "lg" ? <p className="mt-2 line-clamp-3 text-muted">{article.excerpt}</p> : null}
          <p className="mt-2 text-xs text-muted">
            {article.author?.name ? `${article.author.name} · ` : ""}
            {timeAgo(article.publishedAt, lang)}
          </p>
        </div>
      </Link>
    </article>
  );
}

export function SectionTitle({ title, href, label }: { title: string; href?: string; label?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 border-b border-ink pb-2">
      <h2 className="flex items-center gap-2 font-serif text-[1.7rem] leading-none">
        <span className="inline-block h-3 w-3 bg-signal" aria-hidden />
        {title}
      </h2>
      {href ? (
        <Link href={href} className="text-sm font-semibold text-signal">
          {label || "All"}
        </Link>
      ) : null}
    </div>
  );
}

export function Pagination({ page, pages, path, query }: { page: number; pages: number; path: string; query?: Record<string, string> }) {
  if (pages <= 1) return null;
  const href = (target: number) => {
    const params = new URLSearchParams(query || {});
    if (target > 1) params.set("page", String(target));
    else params.delete("page");
    const value = params.toString();
    return value ? `${path}?${value}` : path;
  };
  const items = pageList(page, pages);
  return (
    <nav className="mt-8 flex flex-wrap items-center gap-2" aria-label="Pagination">
      {page > 1 ? <Link className="border border-line px-3 py-1.5 text-sm" href={href(page - 1)}>Previous</Link> : null}
      {items.map((item, index) => (
        <span key={item} className="flex items-center gap-2">
          {index > 0 && item - items[index - 1] > 1 ? <span className="text-muted">…</span> : null}
          <Link href={href(item)} aria-current={item === page ? "page" : undefined} className={`min-w-9 px-3 py-1.5 text-center text-sm ${item === page ? "bg-ink text-white" : "border border-line"}`}>
            {item}
          </Link>
        </span>
      ))}
      {page < pages ? <Link className="border border-line px-3 py-1.5 text-sm" href={href(page + 1)}>Next</Link> : null}
    </nav>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => (
          <li key={`${item.name}-${index}`} className="flex items-center gap-1">
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? <Link href={item.href} className="hover:text-signal">{item.name}</Link> : <span className="text-ink">{item.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export function EmptyState({ text }: { text: string }) {
  return <p className="border border-dashed border-line bg-card px-4 py-10 text-center text-muted">{text}</p>;
}
