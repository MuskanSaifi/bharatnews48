import { listingMeta, NewsScreen } from "@/components/site/screens";
import { clampPage } from "@/lib/utils";
import { getBreakingTicker, getLang } from "@/server/queries";
import Link from "next/link";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return listingMeta("Breaking News", "Breaking headlines from Bharat News 48.", "/breaking", clampPage((await searchParams).page));
}

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [page, lang, ticker] = await Promise.all([searchParams.then((params) => clampPage(params.page)), getLang(), getBreakingTicker()]);
  return (
    <>
      {ticker.length ? (
        <div className="mx-auto max-w-6xl px-4 pt-6">
          <ul className="space-y-2 border border-signal/30 bg-white p-4">
            {ticker.map((item) => <li key={item.id}><Link href={item.href || "/breaking"} className="font-semibold text-signal">{item.headline}</Link></li>)}
          </ul>
        </div>
      ) : null}
      <NewsScreen title={lang === "hi" ? "ब्रेकिंग न्यूज़" : "Breaking News"} path="/breaking" lang={lang} page={page} filter={{ breaking: true }} />
    </>
  );
}
