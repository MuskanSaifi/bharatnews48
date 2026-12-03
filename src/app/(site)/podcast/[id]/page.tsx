import Link from "next/link";
import { notFound } from "next/navigation";
import { getLang, getPodcast, listPodcasts } from "@/server/queries";
import { safeStream } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const item = await getPodcast((await params).id);
  return { title: item?.title || "Podcast", description: item?.description || "Bharat News 48 podcast." };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [lang, item, items] = await Promise.all([getLang(), getPodcast(id), listPodcasts(true)]);
  if (!item) notFound();
  const stream = safeStream(item.youtubeUrl);
  const hi = lang === "hi";
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link href="/podcast" className="text-sm font-bold text-[#C10907]">{hi ? "सभी पॉडकास्ट" : "All podcasts"}</Link>
      <h1 className="mt-2 font-serif text-4xl">{item.title}</h1>
      {stream?.kind === "youtube" ? <iframe title={item.title} src={stream.src} className="mt-4 aspect-video w-full bg-black" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /> : null}
      {item.description ? <p className="mt-3 leading-7">{item.description}</p> : null}
      <ul className="mt-6 divide-y divide-[#eee] bg-white shadow-sm">
        {items.filter((row) => row.id !== item.id).map((row) => (
          <li key={row.id}><Link href={`/podcast/${row.id}`} className="block px-4 py-3 font-semibold hover:text-[#C10907]">{row.title}</Link></li>
        ))}
      </ul>
    </div>
  );
}
