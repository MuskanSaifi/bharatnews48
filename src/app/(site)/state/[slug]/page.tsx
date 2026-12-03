import { notFound } from "next/navigation";
import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getLang, listLocations } from "@/server/queries";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const items = await listLocations("state");
  const item = items.find((entry) => entry.slug === slug);
  return listingMeta(item ? `${item.name} News` : "State news", `News from ${item?.name || "this state"}.`, `/state/${slug}`, clampPage((await searchParams).page));
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const items = await listLocations("state");
  const item = items.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const [lang, page] = await Promise.all([getLang(), searchParams.then((value) => clampPage(value.page))]);
  return <NewsScreen title={`${item.name}`} description={lang === "hi" ? `${item.name} की खबरें` : `News from ${item.name}`} path={`/state/${slug}`} lang={lang} page={page} filter={{ state: item.name }} />;
}
