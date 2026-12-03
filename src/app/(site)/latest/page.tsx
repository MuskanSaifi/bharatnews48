import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getLang } from "@/server/queries";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = clampPage((await searchParams).page);
  return listingMeta("Latest News", "The latest Hindi and English stories from Bharat News 48.", "/latest", page);
}

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = clampPage((await searchParams).page);
  const lang = await getLang();
  return <NewsScreen title={lang === "hi" ? "ताज़ा खबर" : "Latest News"} path="/latest" lang={lang} page={page} filter={{}} />;
}
