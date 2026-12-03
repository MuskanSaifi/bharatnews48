import { notFound } from "next/navigation";
import { CMS_PATHS } from "@/lib/constants";
import { CmsScreen, cmsMetadata } from "@/components/site/screens";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!CMS_PATHS[slug]) return {};
  return cmsMetadata(slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!CMS_PATHS[slug]) notFound();
  return <CmsScreen slug={slug} />;
}
