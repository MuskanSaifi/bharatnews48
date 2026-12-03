import { getLang, getLiveStream, listArticles } from "@/server/queries";
import { safeStream } from "@/lib/utils";
import { NewsCard } from "@/components/site/parts";
import { t } from "@/lib/i18n";

export const metadata = { title: "Live TV", description: "Watch the Bharat News 48 live stream when the newsroom is on air.", alternates: { canonical: "/live" } };

export default async function Page() {
  const [lang, live, videos] = await Promise.all([getLang(), getLiveStream(), listArticles({ video: true, limit: 6 })]);
  const stream = live?.streamUrl ? safeStream(live.streamUrl) : null;
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-serif text-5xl">{t(lang, "live")}</h1>
      {live?.active && stream ? (
        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-signal">{live.isLive ? t(lang, "onAir") : live.title}</p>
          {stream.kind === "youtube" ? <iframe title={live.title} src={stream.src} className="aspect-video w-full bg-black" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : <video className="aspect-video w-full bg-black" controls poster={live.thumbnail || undefined} src={stream.src} />}
          <p className="mt-3 text-muted">{live.description}</p>
        </div>
      ) : <p className="mt-6 border border-line bg-card px-4 py-10 text-muted">{t(lang, "offAir")}</p>}
      <h2 className="mt-10 font-serif text-3xl">{t(lang, "videos")}</h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-3">{videos.items.map((article) => <NewsCard key={article.id} article={article} lang={lang} />)}</div>
    </div>
  );
}
