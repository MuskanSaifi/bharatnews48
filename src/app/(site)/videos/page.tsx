import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getLang } from "@/server/queries";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return listingMeta("Video News", "Video stories from Bharat News 48.", "/videos", clampPage((await searchParams).page));
}

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = clampPage((await searchParams).page);
  const lang = await getLang();
  return <NewsScreen title={lang === "hi" ? "वीडियो खबर" : "Video News"} description={lang === "hi" ? "वीडियो के साथ प्रकाशित खबरें।" : "Stories published with video."} path="/videos" lang={lang} page={page} filter={{ video: true }} />;
}
