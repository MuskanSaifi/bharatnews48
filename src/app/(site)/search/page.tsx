import { listingMeta, NewsScreen, searchQuery } from "@/components/site/screens";
import { clampPage, one } from "@/lib/utils";
import { getCategories, getLang } from "@/server/queries";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return listingMeta("Search", "Search Bharat News 48.", "/search", clampPage(params.page), true);
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = one(params.q);
  const language = one(params.language);
  const category = one(params.category);
  const page = clampPage(params.page);
  const [lang, categories] = await Promise.all([getLang(), getCategories()]);
  return (
    <>
      <form action="/search" className="mx-auto grid max-w-6xl gap-3 px-4 pt-6 md:grid-cols-4">
        <label className="text-sm md:col-span-2">Search<input name="q" defaultValue={q} className="mt-1 w-full border border-line bg-white px-3 py-2" /></label>
        <label className="text-sm">Category
          <select name="category" defaultValue={category} className="mt-1 w-full border border-line bg-white px-3 py-2">
            <option value="">All</option>
            {categories.filter((item) => !item.parentId).map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-sm">Language
          <select name="language" defaultValue={language} className="mt-1 w-full border border-line bg-white px-3 py-2">
            <option value="">All</option>
            <option value="hi">Hindi</option>
            <option value="en">English</option>
          </select>
        </label>
        <button className="w-fit bg-ink px-4 py-2 text-sm font-semibold text-white">Search</button>
      </form>
      <NewsScreen title={q ? `Search: ${q}` : lang === "hi" ? "खोज" : "Search"} path="/search" lang={lang} page={page} query={searchQuery({ q, language, category })} filter={{ q, language, categorySlug: category || undefined }} />
    </>
  );
}
