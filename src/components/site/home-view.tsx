import Link from "next/link";
import { sectionOn } from "@/lib/constants";
import { t } from "@/lib/i18n";
import type { ArticleCard, BreakingDTO, CategoryDTO, Language, LiveDTO, SettingsDTO } from "@/lib/types";
import { makeSlug } from "@/lib/slug";
import { categoryLabel, safeStream, timeAgo, youtubeId } from "@/lib/utils";
import { AdSlot } from "@/components/site/ads";
import { NewsletterForm } from "@/components/site/forms";
import { EmptyState, SectionTitle } from "@/components/site/parts";

const ICONS = [
  { slug: "national", hi: "देश", en: "National", path: "M12 3l7 4v5c0 5-3.2 8.4-7 9-3.8-.6-7-4-7-9V7l7-4z" },
  { slug: "states", hi: "राज्य", en: "States", href: "/states", path: "M4 10h7V4H4v6zm9 10h7v-6h-7v6zM4 20h7v-6H4v6zm9-9h7V4h-7v7z" },
  { slug: "politics", hi: "राजनीति", en: "Politics", path: "M4 20h16v-2H4v2zM6 18V9l6-5 6 5v9h-3v-5h-6v5H6z" },
  { slug: "crime", hi: "क्राइम", en: "Crime", path: "M12 3l8 4v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V7l8-4z" },
  { slug: "business", hi: "बिजनेस", en: "Business", path: "M4 19h16v2H4v-2zM6 17V9h3v8H6zm5 0V5h3v12h-3zm5 0v-6h3v6h-3z" },
  { slug: "sports", hi: "खेल", en: "Sports", path: "M12 3a9 9 0 100 18 9 9 0 000-18zm0 2c1.2 1.4 2 3.6 2.2 6H9.8C10 8.6 10.8 6.4 12 5zm-6.5 3.2A7 7 0 017.2 13H5.1a7 7 0 012.4-4.8zM5.1 15h2.1a7 7 0 002.6 4.6A7 7 0 015.1 15zM12 19c-1.2-1.4-2-3.6-2.2-6h4.4c-.2 2.4-1 4.6-2.2 6zm3.2.6A7 7 0 0017.8 15h2.1a7 7 0 01-4.7 4.6zM18.9 13h-2.1a7 7 0 00-1.7-4.8A7 7 0 0118.9 13z" },
  { slug: "entertainment", hi: "मनोरंजन", en: "Entertainment", path: "M4 6h16v12H4V6zm2 2v8l5-4-5-4zm6 1h6v2h-6V9zm0 4h6v2h-6v-2z" },
  { slug: "lifestyle", hi: "लाइफस्टाइल", en: "Lifestyle", path: "M12 3c2 3 2 5 0 8 3-1 6 1 6 4a6 6 0 11-12 0c0-3 3-5 6-4-2-3-2-5 0-8z" },
  { slug: "education", hi: "शिक्षा", en: "Education", path: "M3 9l9-5 9 5-9 5-9-5zm2.2 2.2V16L12 19l6.8-3v-4.8L12 14.2 5.2 11.2z" },
];

function clock(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
}

function views(count: number) {
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
  if (count >= 1000) return `${Math.round(count / 100) / 10}K`;
  return String(count);
}

function picture(article: ArticleCard) {
  if (article.featuredImage?.url) return article.featuredImage.url;
  const id = youtubeId(article.videoUrl || "");
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "";
}

function Shot({ article, className }: { article: ArticleCard; className: string }) {
  const src = picture(article);
  if (!src) return <div className={`${className} bg-[#2a2a2a]`} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={article.featuredImage?.alt || article.headline} className={`${className} object-cover`} />
  );
}

function SocialRow({ settings }: { settings: SettingsDTO }) {
  const items = [
    ["youtube", settings.socials.youtube, "M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM9.8 15.5v-6.6l6.2 3.3-6.2 3.3z"],
    ["facebook", settings.socials.facebook, "M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z"],
    ["twitter", settings.socials.twitter, "M17.5 3h3.1l-6.8 7.8L22 21h-6.2l-4.8-6.3L5.7 21H2.6l7.3-8.4L2 3h6.3l4.4 5.8L17.5 3z"],
    ["instagram", settings.socials.instagram, "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 4.2A3.8 3.8 0 1015.8 11 3.8 3.8 0 0012 7.2z"],
  ] as const;
  return (
    <div className="mb-4 flex gap-2">
      {items.filter((item) => item[1]).map(([name, url, path]) => (
        <a key={name} href={url} className="grid h-9 w-9 place-items-center rounded-md bg-white text-[#C10907]" aria-label={name} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden><path d={path} /></svg>
        </a>
      ))}
    </div>
  );
}

export function HomeView({
  lang,
  settings,
  featured,
  latest,
  trending,
  mostRead,
  popular,
  editors,
  categoryBlocks,
  states,
  cities,
  videos,
  breaking,
  live,
}: {
  lang: Language;
  settings: SettingsDTO;
  featured: ArticleCard[];
  latest: ArticleCard[];
  trending: ArticleCard[];
  mostRead: ArticleCard[];
  popular: ArticleCard[];
  editors: ArticleCard[];
  categoryBlocks: { category: CategoryDTO; articles: ArticleCard[] }[];
  states: { name: string; articles: ArticleCard[] }[];
  cities: { name: string; articles: ArticleCard[] }[];
  videos: ArticleCard[];
  breaking: BreakingDTO[];
  live: LiveDTO | null;
}) {
  const hi = lang === "hi";
  const show = (key: string) => sectionOn(settings.homepageSections, key);
  const lead = featured[0] || latest[0];
  const stack = (featured.length > 1 ? featured.slice(1) : latest.filter((article) => article.id !== lead?.id)).slice(0, 3);
  const rail = latest.filter((article) => article.id !== lead?.id && !stack.some((item) => item.id === article.id)).slice(0, 8);
  const stateLead = states[0]?.articles[0];
  const videoLead = videos[0] || latest.find((article) => article.videoUrl) || null;
  const stream = live?.streamUrl ? safeStream(live.streamUrl) : null;

  return (
    <div className="bg-[#f6f7f9]">
      <div className="mx-auto max-w-[1240px] px-3 py-4">
        {show("ads") ? <div className="mb-4"><AdSlot placement="homepage_top" /></div> : null}
        {show("hero") && lead ? (
          <section className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.85fr)_270px]">
            <Link href={`/news/${lead.slug}`} className="group relative min-h-[320px] overflow-hidden bg-[#111] text-white lg:min-h-[460px]">
              <Shot article={lead} className="absolute inset-0 h-full w-full" />
              <span className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
              <span className="absolute top-4 left-4 bg-[#C10907] px-2 py-1 text-xs font-bold">{hi ? "बड़ी खबर" : "Top story"}</span>
              <span className="absolute right-4 bottom-24 grid h-12 w-12 place-items-center rounded-full bg-white/90 text-[#C10907]">▶</span>
              <span className="absolute right-4 bottom-24 translate-x-14 rounded bg-[#C10907] px-2 py-1 text-xs font-bold">{hi ? "वीडियो देखें" : "Watch"}</span>
              <span className="absolute inset-x-0 bottom-0 p-4">
                <span className={`block text-2xl leading-tight font-extrabold md:text-[1.7rem] ${lead.language === "hi" ? "font-devanagari" : ""}`}>{lead.headline}</span>
                <span className="mt-2 block text-xs text-white/80">{timeAgo(lead.publishedAt, lang)} • {views(lead.views)}</span>
              </span>
            </Link>
            <div className="grid gap-3">
              {stack.map((article) => (
                <Link key={article.id} href={`/news/${article.slug}`} className="grid grid-cols-[118px_minmax(0,1fr)] gap-3 bg-white p-2 shadow-sm">
                  <Shot article={article} className="h-[78px] w-full" />
                  <span>
                    <span className={`line-clamp-3 text-[15px] leading-snug font-bold ${article.language === "hi" ? "font-devanagari" : ""}`}>{article.headline}</span>
                    <span className="mt-1 block text-[11px] text-[#777]">{timeAgo(article.publishedAt, lang)} • {views(article.views)}</span>
                  </span>
                </Link>
              ))}
            </div>
            <aside className="bg-[#C10907] p-3 text-white">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-extrabold">{hi ? "ताजा खबरें" : "Latest"}</h2>
                <Link href="/latest" className="text-xs font-semibold text-white/90">{hi ? "और देखें" : "More"} →</Link>
              </div>
              <ul>
                {(rail.length ? rail : latest.slice(0, 8)).map((article) => (
                  <li key={article.id} className="border-t border-white/20 py-2.5">
                    <Link href={`/news/${article.slug}`} className="grid grid-cols-[46px_minmax(0,1fr)] gap-2">
                      <span className="text-xs font-bold text-white/80">{clock(article.publishedAt)}</span>
                      <span className={`text-sm leading-snug font-semibold ${article.language === "hi" ? "font-devanagari" : ""}`}>{article.headline}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          </section>
        ) : <EmptyState text={t(lang, "empty")} />}

        <nav className="mt-4 grid grid-cols-3 gap-2 bg-white p-3 shadow-sm sm:grid-cols-5 lg:grid-cols-9" aria-label={hi ? "श्रेणियाँ" : "Categories"}>
          {ICONS.map((item) => (
            <Link key={item.slug} href={item.href || `/category/${item.slug}`} className="grid justify-items-center gap-1 py-2 text-center hover:text-[#C10907]">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[#fff1f1] text-[#C10907]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden><path d={item.path} /></svg>
              </span>
              <span className="text-xs font-bold">{hi ? item.hi : item.en}</span>
            </Link>
          ))}
        </nav>

        <section className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_300px]">
          {show("states") ? (
            <div className="bg-white p-3 shadow-sm">
              <div className="mb-3 flex items-center justify-between border-l-4 border-[#C10907] pl-2">
                <h2 className="text-lg font-extrabold">{hi ? "राज्य समाचार" : "State news"}</h2>
                <Link href="/states" className="text-xs font-bold text-[#C10907]">{hi ? "और देखें" : "More"} →</Link>
              </div>
              {stateLead ? (
                <Link href={`/news/${stateLead.slug}`} className="grid gap-3 sm:grid-cols-[140px_minmax(0,1fr)]">
                  <Shot article={stateLead} className="h-24 w-full" />
                  <span>
                    <span className="line-clamp-3 font-bold leading-snug">{stateLead.headline}</span>
                    <span className="mt-1 block text-[11px] text-[#777]">{timeAgo(stateLead.publishedAt, lang)} • {views(stateLead.views)}</span>
                  </span>
                </Link>
              ) : <p className="text-sm text-[#777]">{t(lang, "empty")}</p>}
              <ul className="mt-3 space-y-2 text-sm">
                {states.slice(0, 4).map((group) => (
                  <li key={group.name}><Link href={`/state/${makeSlug(group.name)}`} className="font-semibold hover:text-[#C10907]">{group.name}</Link></li>
                ))}
              </ul>
            </div>
          ) : <div />}
          {show("videos") ? (
            <div className="bg-white p-3 shadow-sm">
              <div className="mb-3 flex items-center justify-between border-l-4 border-[#C10907] pl-2">
                <h2 className="text-lg font-extrabold">{hi ? "वीडियो न्यूज" : "Video news"}</h2>
                <Link href="/videos" className="text-xs font-bold text-[#C10907]">{hi ? "और देखें" : "More"} →</Link>
              </div>
              {videoLead ? (
                <Link href={`/news/${videoLead.slug}`} className="relative block overflow-hidden bg-[#111] text-white">
                  <Shot article={videoLead} className="aspect-video w-full opacity-80" />
                  <span className="absolute inset-0 grid place-items-center"><span className="grid h-12 w-12 place-items-center rounded-full bg-[#C10907] text-lg">▶</span></span>
                  <span className="absolute bottom-3 left-3 bg-[#C10907] px-2 py-1 text-[10px] font-black">TOP NEWS</span>
                </Link>
              ) : <p className="text-sm text-[#777]">{t(lang, "noVideo")}</p>}
              <ul className="mt-2 divide-y divide-[#f2f2f2]">
                {latest.filter((article) => article.id !== videoLead?.id).slice(0, 4).map((article) => (
                  <li key={article.id}>
                    <Link href={`/news/${article.slug}`} className="block py-2 text-sm font-semibold leading-snug hover:text-[#C10907]">{article.headline}</Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-bold">{hi ? "देश-विदेश की सभी बड़ी खबरें एक साथ | Bharat News 48" : "The big stories, in one place"}</p>
            </div>
          ) : <div />}
          {show("newsletter") ? (
            <div className="overflow-hidden bg-[#C10907] text-white shadow-sm">
              <div className="p-4 pb-0">
                <p className="text-lg font-extrabold leading-snug">{hi ? "Bharat News 48 को सोशल मीडिया पर फॉलो करें" : "Follow Bharat News 48"}</p>
                <div className="mt-3"><SocialRow settings={settings} /></div>
              </div>
              <NewsletterForm lang={lang} channel />
            </div>
          ) : null}
        </section>

        {show("live") && live?.active && stream ? (
          <section className="mt-4 bg-white p-3 shadow-sm">
            <SectionTitle title={t(lang, "live")} href="/live" />
            {stream.kind === "youtube" ? <iframe title={live.title} src={stream.src} className="aspect-video w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <video className="aspect-video w-full bg-black" controls src={stream.src} poster={live.thumbnail || undefined} />}
          </section>
        ) : null}

        {show("categories") && categoryBlocks.length ? (
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {categoryBlocks.map((block) => {
              const [lead, ...rest] = block.articles;
              return (
                <section key={block.category.id} className="bg-white shadow-sm">
                  <div className="flex items-center gap-2 border-b border-[#f0f0f0] px-3 py-2">
                    {block.category.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={block.category.image} alt="" className="h-7 w-7 rounded-full object-cover" />
                    ) : <span className="h-2.5 w-2.5 bg-[#C10907]" />}
                    <h2 className="font-extrabold">{categoryLabel(block.category, lang)}</h2>
                    <Link href={`/category/${block.category.slug}`} className="ml-auto text-xs font-bold text-[#C10907]">{hi ? "और देखें" : "More"}</Link>
                  </div>
                  {lead ? (
                    <div className="grid gap-3 p-3 sm:grid-cols-[150px_minmax(0,1fr)]">
                      <Link href={`/news/${lead.slug}`} className="block">
                        <Shot article={lead} className="aspect-[16/10] w-full" />
                        <span className="mt-2 block text-sm font-bold leading-snug">{lead.headline}</span>
                      </Link>
                      <ul className="divide-y divide-[#f2f2f2]">
                        {rest.slice(0, 6).map((article) => (
                          <li key={article.id}>
                            <Link href={`/news/${article.slug}`} className="flex items-start gap-2 py-2 text-sm font-semibold leading-snug hover:text-[#C10907]">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C10907]" />
                              <span>{article.headline}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>
        ) : null}

        {show("editors") && editors.length ? (
          <section className="mt-6">
            <SectionTitle title={t(lang, "editors")} />
            <ul className="divide-y divide-[#eee] bg-white shadow-sm">
              {editors.map((article) => (
                <li key={article.id}>
                  <Link href={`/news/${article.slug}`} className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 p-3 hover:text-[#C10907]">
                    <Shot article={article} className="aspect-[16/10] w-full" />
                    <span className="font-bold leading-snug">{article.headline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            {show("popular") && popular.length ? (
              <section>
                <SectionTitle title={t(lang, "popular")} />
                <ul className="divide-y divide-[#eee] bg-white shadow-sm">
                  {popular.map((article) => (
                    <li key={article.id}>
                      <Link href={`/news/${article.slug}`} className="grid grid-cols-[88px_minmax(0,1fr)] gap-3 p-3 text-sm font-semibold leading-snug hover:text-[#C10907]">
                        <Shot article={article} className="aspect-[16/10] w-full" />
                        <span>{article.headline}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            {cities.length && show("states") ? (
              <section className="mt-6">
                <SectionTitle title={t(lang, "cityWise")} href="/cities" />
                <div className="grid gap-3 sm:grid-cols-2">
                  {cities.slice(0, 4).map((group) => (
                    <Link key={group.name} href={`/city/${makeSlug(group.name)}`} className="bg-white p-3 shadow-sm hover:text-[#C10907]">
                      <span className="font-bold">{group.name}</span>
                      <span className="mt-1 block text-sm text-[#666]">{group.articles[0]?.headline}</span>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
          <aside className="space-y-4">
            {show("ads") ? <AdSlot placement="homepage_sidebar" /> : null}
            {show("trending") && (trending.length || mostRead.length) ? (
              <section className="bg-white p-3 shadow-sm">
                <h2 className="border-l-4 border-[#C10907] pl-2 font-extrabold">{t(lang, "trending")}</h2>
                <ol className="mt-3 space-y-3">
                  {(trending.length ? trending : mostRead).slice(0, 5).map((article, index) => (
                    <li key={article.id}>
                      <Link href={`/news/${article.slug}`} className="grid grid-cols-[28px_minmax(0,1fr)] gap-2">
                        <span className="font-black text-[#C10907]">{index + 1}</span>
                        <span className="text-sm font-semibold leading-snug">{article.headline}</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
            {breaking.length ? (
              <section className="bg-white p-3 shadow-sm">
                <SectionTitle title={t(lang, "breaking")} href="/breaking" />
                <ul className="space-y-2 text-sm">{breaking.slice(0, 5).map((item) => <li key={item.id}><Link href={item.href || "/breaking"} className="hover:text-[#C10907]">{item.headline}</Link></li>)}</ul>
              </section>
            ) : null}
          </aside>
        </div>
        {show("ads") ? <div className="mt-6"><AdSlot placement="homepage_mid" /></div> : null}
      </div>
    </div>
  );
}
