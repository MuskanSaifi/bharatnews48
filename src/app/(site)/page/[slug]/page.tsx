import { CmsScreen, cmsMetadata } from "@/components/site/screens";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return cmsMetadata((await params).slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <CmsScreen slug={(await params).slug} />;
}
