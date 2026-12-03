import { SettingsForm } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { getSettings } from "@/server/queries";

export const metadata = { title: "SEO" };

export default async function Page() {
  const access = await requireStaffPage(["seo.view", "seo.edit"]);
  if (access.forbidden) return <Forbidden />;
  const settings = await getSettings();
  return (
    <div className="grid gap-4">
      <h1 className="font-serif text-4xl">SEO</h1>
      <p className="max-w-3xl text-sm text-muted">
        These settings feed the default title, description, social image, Search Console verification and Analytics ID.
        A news sitemap lists recent articles for Google News. Publishing a sitemap does not guarantee inclusion in Google News or any search ranking.
      </p>
      <ul className="flex flex-wrap gap-4 text-sm">
        <li><a className="text-signal" href="/sitemap.xml">XML sitemap</a></li>
        <li><a className="text-signal" href="/news-sitemap.xml">News sitemap</a></li>
        <li><a className="text-signal" href="/robots.txt">robots.txt</a></li>
        <li><a className="text-signal" href="/feed.xml">RSS feed</a></li>
      </ul>
      <SettingsForm settings={settings} />
    </div>
  );
}
