import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cmsPath } from "@/lib/constants";
import { t } from "@/lib/i18n";
import type { Language } from "@/lib/types";
import { absoluteUrl, clampPage, one } from "@/lib/utils";
import { ContactForm } from "@/components/site/forms";
import { Breadcrumbs, EmptyState, JsonLd, NewsCard, Pagination, SectionTitle } from "@/components/site/parts";
import { getLang, getPublishedPage, getSettings, listArticles, listLocations } from "@/server/queries";

export async function listingMeta(title: string, description: string, path: string, page: number, noindex = false): Promise<Metadata> {
  const canonical = page > 1 ? `${path}?page=${page}` : path;
  return {
    title: page > 1 ? `${title} – Page ${page}` : title,
    description,
    alternates: { canonical },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: canonical },
  };
}

export async function NewsScreen({
  title,
  description,
  path,
  lang,
  page,
  query,
  filter,
}: {
  title: string;
  description?: string;
  path: string;
  lang: Language;
  page: number;
  query?: Record<string, string>;
  filter: Parameters<typeof listArticles>[0];
}) {
  const result = await listArticles({ ...filter, page });
  const crumbs = [{ name: t(lang, "home"), href: "/" }, { name: title }];
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Breadcrumbs items={crumbs} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: crumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: item.href ? absoluteUrl(item.href) : undefined })) }} />
      <h1 className="mt-3 font-serif text-4xl md:text-5xl">{title}</h1>
      {description ? <p className="mt-3 max-w-3xl text-lg text-muted">{description}</p> : null}
      {result.items.length ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((article) => <NewsCard key={article.id} article={article} lang={lang} />)}
        </div>
      ) : <div className="mt-6"><EmptyState text={t(lang, "empty")} /></div>}
      <Pagination page={result.page} pages={result.pages} path={path} query={query} />
    </div>
  );
}

export async function CmsScreen({ slug }: { slug: string }) {
  const [page, settings, lang] = await Promise.all([getPublishedPage(slug), getSettings(), getLang()]);
  if (!page) notFound();
  const facts = [
    ["Publication", settings.siteName],
    ["Editor", settings.editorName],
    ["Owner", settings.ownerName],
    ["Email", settings.contactEmail],
    ["Phone", settings.contactPhone],
    ["Address", settings.address],
    ["Grievance officer", settings.grievanceOfficer],
  ].filter(([, value]) => value);
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ name: t(lang, "home"), href: "/" }, { name: page.title }]} />
      <h1 className="mt-3 font-serif text-5xl">{page.title}</h1>
      <div className="story mt-6" dangerouslySetInnerHTML={{ __html: page.content }} />
      {facts.length ? (
        <dl className="mt-8 grid gap-3 border border-line bg-card p-4 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
              <dd className="mt-1">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-6 text-sm text-muted">Publisher details have not been added yet. Add the legal name, editor, address and grievance officer in Website Settings. Do not publish registration numbers until they are real.</p>
      )}
      {slug === "contact" || slug === "advertise" || slug === "grievance" ? (
        <div className="mt-8">
          <ContactForm subject={slug === "grievance" ? "Grievance" : slug === "advertise" ? "Advertising enquiry" : "Newsroom"} />
        </div>
      ) : null}
    </div>
  );
}

export async function LocationIndex({ type, lang }: { type: "state" | "city"; lang: Language }) {
  const items = await listLocations(type);
  const title = type === "state" ? t(lang, "stateWise") : t(lang, "cityWise");
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-serif text-5xl">{title}</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {items.map((item) => (
          <a key={item.slug} href={`/${type}/${item.slug}`} className="border border-line bg-card px-4 py-3 hover:border-signal">
            <span className="font-serif text-xl">{item.name}</span>
            {item.state ? <span className="mt-1 block text-sm text-muted">{item.state}</span> : null}
          </a>
        ))}
      </div>
    </div>
  );
}

export async function readSearch(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const params = await searchParams;
  return { page: clampPage(params.page), q: one(params.q), language: one(params.language), category: one(params.category) };
}

export function searchQuery(values: { q?: string; language?: string; category?: string }) {
  const query: Record<string, string> = {};
  if (values.q) query.q = values.q;
  if (values.language) query.language = values.language;
  if (values.category) query.category = values.category;
  return query;
}

export async function cmsMetadata(slug: string): Promise<Metadata> {
  const page = await getPublishedPage(slug);
  const settings = await getSettings();
  if (!page) return { title: "Page" };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || settings.seo.description,
    alternates: { canonical: cmsPath(slug) },
  };
}

export function SectionHeading({ title }: { title: string }) {
  return <SectionTitle title={title} />;
}
