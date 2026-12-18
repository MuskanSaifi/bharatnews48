import type { Metadata } from "next";
import { DM_Sans, Newsreader, Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { getLang, getSettings } from "@/server/queries";
import { GOOGLE_SITE_VERIFICATION } from "@/lib/constants";
import { absoluteUrl, validGaId, validVerification } from "@/lib/utils";

const dm = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-dm", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-newsreader", display: "swap" });
const hindi = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-hindi", display: "swap" });
const hindiSerif = Noto_Serif_Devanagari({ subsets: ["devanagari"], weight: ["600", "700"], variable: "--font-hindi-serif", display: "swap" });

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const google = validVerification(settings.seo.googleVerification) || GOOGLE_SITE_VERIFICATION;
  const bing = validVerification(settings.seo.bingVerification);
  return {
    metadataBase: new URL(absoluteUrl("/")),
    title: { default: settings.seo.title || settings.siteName, template: `%s | ${settings.siteName}` },
    description: settings.seo.description,
    keywords: settings.seo.keywords ? settings.seo.keywords.split(",").map((item) => item.trim()) : undefined,
    applicationName: settings.siteName,
    authors: settings.editorName ? [{ name: settings.editorName }] : undefined,
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: {
      type: "website",
      locale: "hi_IN",
      alternateLocale: ["en_IN"],
      siteName: settings.siteName,
      title: settings.seo.title || settings.siteName,
      description: settings.seo.description,
      url: absoluteUrl("/"),
      images: settings.seo.ogImage ? [{ url: settings.seo.ogImage }] : [{ url: "/opengraph-image" }],
    },
    twitter: { card: "summary_large_image", title: settings.seo.title || settings.siteName, description: settings.seo.description },
    verification: {
      google,
      other: bing ? { "msvalidate.01": bing } : undefined,
    },
    icons: settings.faviconUrl ? { icon: settings.faviconUrl } : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, settings] = await Promise.all([getLang(), getSettings()]);
  const ga = validGaId(settings.gaMeasurementId);
  return (
    <html lang={lang} className={`${dm.variable} ${newsreader.variable} ${hindi.variable} ${hindiSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        {ga ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
