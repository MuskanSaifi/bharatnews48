import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getLang } from "@/server/queries";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const tag = decodeURIComponent(slug);
  return listingMeta(tag, `Stories tagged ${tag}.`, `/tag/${encodeURIComponent(tag)}`, clampPage((await searchParams).page));
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const tag = decodeURIComponent(slug);
  const [lang, page] = await Promise.all([getLang(), searchParams.then((value) => clampPage(value.page))]);
  return <NewsScreen title={tag} path={`/tag/${encodeURIComponent(tag)}`} lang={lang} page={page} filter={{ tag }} />;
}
