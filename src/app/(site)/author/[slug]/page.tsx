import { notFound } from "next/navigation";
import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getAuthorProfile, getLang } from "@/server/queries";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const author = await getAuthorProfile(slug);
  return listingMeta(author ? author.name : "Reporter", author?.bio || "Stories by this reporter.", `/author/${slug}`, clampPage((await searchParams).page));
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const author = await getAuthorProfile(slug);
  if (!author) notFound();
  const [lang, page] = await Promise.all([getLang(), searchParams.then((params) => clampPage(params.page))]);
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <div className="flex gap-4 border border-line bg-card p-4">
          {author.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={author.photo} alt="" className="h-20 w-20 object-cover" />
          ) : null}
          <div>
            <h1 className="font-serif text-4xl">{author.name}</h1>
            {author.designation ? <p className="text-signal">{author.designation}</p> : null}
            <p className="text-sm text-muted">{[author.city, author.state].filter(Boolean).join(", ")}</p>
            {author.bio ? <p className="mt-2 max-w-2xl">{author.bio}</p> : null}
          </div>
        </div>
      </div>
      <NewsScreen title={lang === "hi" ? "रिपोर्ट्स" : "Stories"} path={`/author/${slug}`} lang={lang} page={page} filter={{ authorSlug: slug }} />
    </>
  );
}
