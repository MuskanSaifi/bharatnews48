import Link from "next/link";
import { getLang, listPodcasts } from "@/server/queries";
import { safeStream } from "@/lib/utils";

export const metadata = { title: "Podcast", description: "Bharat News 48 podcast episodes.", alternates: { canonical: "/podcast" } };

function Player({ title, url }: { title: string; url: string }) {
  const stream = safeStream(url);
  if (!stream || stream.kind !== "youtube") return null;
  return <iframe title={title} src={stream.src} className="aspect-video w-full bg-black" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />;
}

export default async function Page() {
  const [lang, items] = await Promise.all([getLang(), listPodcasts(true)]);
  const hi = lang === "hi";
  const lead = items[0];
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="font-serif text-5xl">{hi ? "पॉडकास्ट" : "Podcast"}</h1>
      <p className="mt-2 text-muted">{hi ? "YouTube par Bharat News 48 के एपिसोड।" : "Bharat News 48 episodes on YouTube."}</p>
      {lead ? (
        <div className="mt-4 bg-white p-3 shadow-sm">
          <Player title={lead.title} url={lead.youtubeUrl} />
          <h2 className="mt-3 text-2xl font-extrabold">{lead.title}</h2>
          {lead.description ? <p className="mt-2 text-sm leading-6">{lead.description}</p> : null}
        </div>
      ) : <p className="mt-6 border border-line bg-white px-4 py-10 text-muted">{hi ? "अभी कोई पॉडकास्ट नहीं है।" : "No podcast yet."}</p>}
      {items.length > 1 ? (
        <ul className="mt-4 divide-y divide-[#eee] bg-white shadow-sm">
          {items.slice(1).map((item) => (
            <li key={item.id}>
              <Link href={`/podcast/${item.id}`} className="block px-4 py-3 font-semibold hover:text-[#C10907]">{item.title}</Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
