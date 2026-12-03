import { notFound } from "next/navigation";
import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getCategories, getLang } from "@/server/queries";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);
  const page = clampPage((await searchParams).page);
  return listingMeta(category?.seoTitle || category?.name || "News", category?.seoDescription || category?.description || "", `/category/${slug}`, page);
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const { slug } = await params;
  const [categories, lang] = await Promise.all([getCategories(), getLang()]);
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();
  const page = clampPage((await searchParams).page);
  const title = lang === "hi" && category.nameHi ? category.nameHi : category.name;
  return <NewsScreen title={title} description={category.description} path={`/category/${slug}`} lang={lang} page={page} filter={{ categorySlug: slug }} />;
}
