import { HomeView } from "@/components/site/home-view";
import { JsonLd } from "@/components/site/parts";
import { absoluteUrl } from "@/lib/utils";
import { getHomeData, getLang, getSettings } from "@/server/queries";

export async function generateMetadata() {
  const settings = await getSettings();
  return {
    title: { absolute: settings.seo.title || settings.siteName },
    description: settings.seo.description,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [settings, lang, data] = await Promise.all([getSettings(), getLang(), getHomeData()]);
  const site = absoluteUrl("/");
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
      { "@type": "NewsMediaOrganization", name: settings.siteName, url: site, email: settings.contactEmail || undefined, logo: settings.logoUrl ? absoluteUrl(settings.logoUrl) : undefined, sameAs: [settings.socials.facebook, settings.socials.instagram, settings.socials.youtube, settings.socials.twitter, settings.socials.whatsapp].filter(Boolean) },
      { "@type": "WebSite", name: settings.siteName, url: site, inLanguage: ["hi", "en"], potentialAction: { "@type": "SearchAction", target: `${site}/search?q={search_term_string}`, "query-input": "required name=search_term_string" } },
        ],
      }} />
      <HomeView lang={lang} settings={settings} {...data} />
    </>
  );
}
