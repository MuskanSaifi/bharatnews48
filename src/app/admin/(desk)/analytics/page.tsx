import Link from "next/link";
import { Forbidden } from "@/components/admin/shell";
import { requireStaffPage } from "@/server/guard";
import { analyticsReport, getSettings } from "@/server/queries";

export const metadata = { title: "Analytics" };

export default async function Page() {
  const access = await requireStaffPage("analytics.view");
  if (access.forbidden) return <Forbidden />;
  const [report, settings] = await Promise.all([analyticsReport(), getSettings()]);
  const max = Math.max(1, ...report.days.map((row) => row.views));
  return (
    <div className="grid gap-6">
      <h1 className="font-serif text-4xl">Analytics</h1>
      <p className="text-sm text-muted">
        On-site counts cover the last 31 days. {settings.gaMeasurementId ? `Google Analytics is set to ${settings.gaMeasurementId}.` : "Add a GA4 measurement ID under SEO or Settings to load Google Analytics."}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border bg-white p-4"><p className="text-xs uppercase text-muted">Page views</p><p className="font-serif text-3xl">{report.views}</p></div>
        <div className="border bg-white p-4"><p className="text-xs uppercase text-muted">Visitors</p><p className="font-serif text-3xl">{report.visitors}</p></div>
      </div>
      <section className="border bg-white p-4">
        <h2 className="font-serif text-2xl">Daily views</h2>
        <div className="mt-4 flex h-32 items-end gap-1">
          {report.days.map((row) => <div key={row.day} title={`${row.day}: ${row.views} views`} className="flex-1 bg-signal" style={{ height: `${Math.max(4, (row.views / max) * 100)}%` }} />)}
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="border bg-white p-4">
          <h2 className="font-serif text-2xl">Popular stories</h2>
          <ul className="mt-3 space-y-2 text-sm">{report.popular.map((story) => <li key={story.slug}><Link href={`/news/${story.slug}`}>{story.headline}</Link> · {story.views}</li>)}</ul>
        </section>
        <section className="border bg-white p-4">
          <h2 className="font-serif text-2xl">Sources</h2>
          <ul className="mt-3 space-y-2 text-sm">{report.sources.length ? report.sources.map(([name, count]) => <li key={name} className="flex justify-between"><span>{name}</span><span>{count}</span></li>) : <li className="text-muted">No source data yet.</li>}</ul>
        </section>
        <section className="border bg-white p-4">
          <h2 className="font-serif text-2xl">Categories</h2>
          <ul className="mt-3 space-y-2 text-sm">{report.categories.length ? report.categories.map(([name, count]) => <li key={name} className="flex justify-between"><span>{name}</span><span>{count}</span></li>) : <li className="text-muted">No category data yet.</li>}</ul>
        </section>
      </div>
    </div>
  );
}
