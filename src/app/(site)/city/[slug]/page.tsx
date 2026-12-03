import { notFound } from "next/navigation";
import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getLang, listLocations } from "@/server/queries";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const items = await listLocations("city");
  const item = items.find((entry) => entry.slug === slug);
  return listingMeta(item ? `${item.name} News` : "City news", `News from ${item?.name || "this city"}.`, `/city/${slug}`, clampPage((await searchParams).page));
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const items = await listLocations("city");
  const item = items.find((entry) => entry.slug === slug);
  if (!item) notFound();
  const [lang, page] = await Promise.all([getLang(), searchParams.then((value) => clampPage(value.page))]);
  return <NewsScreen title={item.name} description={item.state} path={`/city/${slug}`} lang={lang} page={page} filter={{ city: item.name }} />;
}
