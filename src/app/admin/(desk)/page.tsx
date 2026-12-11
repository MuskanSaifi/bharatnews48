import Link from "next/link";
import { SampleButton } from "@/components/admin/panels";
import { Forbidden } from "@/components/admin/shell";
import { can, ROLE_LABELS, type Role } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { requireStaffPage } from "@/server/guard";
import { dashboardStats } from "@/server/queries";

export const metadata = { title: "Dashboard" };

export default async function Page() {
  const access = await requireStaffPage("dashboard.view");
  if (access.forbidden) return <Forbidden />;
  const stats = await dashboardStats();
  const role = ROLE_LABELS[access.user.role as Role] || access.user.role;
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const max = Math.max(1, ...stats.trend.map((row) => row.views));
  const cards = [
    { label: "Published", value: stats.published, href: "/admin/news?status=published", hint: "Live on the site" },
    { label: "Pending review", value: stats.pending, href: "/admin/news?status=pending_review", hint: "Waiting for an editor" },
    { label: "Drafts", value: stats.drafts, href: "/admin/news?status=draft", hint: "Not sent yet" },
    { label: "Visitors today", value: stats.todayVisitors, href: "/admin/analytics", hint: "Since midnight IST" },
  ];
  const shortcuts = [
    can(access.user.role, "news.create") ? { href: "/admin/news/new", label: "New story", detail: "Headline, photo, YouTube" } : null,
    can(access.user.role, "news.view") ? { href: "/admin/news", label: "All news", detail: `${stats.articles} stories on the desk` } : null,
    can(access.user.role, "homepage.edit") ? { href: "/admin/homepage", label: "Homepage", detail: "Turn sections on or off" } : null,
    can(access.user.role, "media.upload") ? { href: "/admin/media", label: "Media", detail: "Photos and video files" } : null,
    can(access.user.role, "breaking.edit") ? { href: "/admin/breaking", label: "Breaking", detail: "The red ticker" } : null,
    can(access.user.role, "settings.edit") ? { href: "/admin/settings", label: "Settings", detail: "Logo, social, SEO" } : null,
  ].filter((item) => item !== null);
  return (
    <div className="grid gap-5">
      <section className="flex flex-wrap items-end justify-between gap-5 rounded-3xl bg-[#12151a] px-6 py-6 text-white shadow-[0_20px_50px_rgba(18,21,26,0.18)]">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-white/50 uppercase">{today}</p>
          <h1 className="mt-2 font-serif text-4xl">{access.user.name || "Newsroom"}</h1>
          <p className="mt-2 text-sm text-white/70">{role} · Bharat News 48 desk</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {can(access.user.role, "news.create") ? <Link href="/admin/news/new" className="rounded-full bg-signal px-5 py-2.5 text-sm font-bold">Create news</Link> : null}
          <Link href="/" className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold">Open website</Link>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-2xl border border-line bg-card p-5 shadow-[0_10px_30px_rgba(18,21,26,0.04)] transition hover:-translate-y-0.5">
            <p className="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">{card.label}</p>
            <p className="mt-2 font-serif text-4xl">{card.value}</p>
            <p className="mt-2 text-xs text-muted">{card.hint}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ["All stories", stats.articles],
          ["Page views", stats.views],
          ["Staff accounts", stats.users],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl border border-line bg-card px-5 py-4">
            <p className="text-[11px] font-bold tracking-[0.14em] text-muted uppercase">{label}</p>
            <p className="mt-1 font-serif text-3xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <section className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Traffic, last 14 days</h2>
            {can(access.user.role, "analytics.view") ? <Link href="/admin/analytics" className="text-xs font-bold text-signal">Open analytics</Link> : null}
          </div>
          {stats.trend.length ? (
            <div className="mt-5 flex h-44 items-end gap-1.5">
              {stats.trend.map((row) => (
                <div key={row.day} className="flex h-full flex-1 flex-col justify-end" title={`${row.day}: ${row.views} views, ${row.visitors} visitors`}>
                  <div className="rounded-t-md bg-signal" style={{ height: `${Math.max(6, (row.views / max) * 100)}%` }} />
                  <span className="mt-1 truncate text-center text-[10px] text-muted">{row.day.slice(8)}</span>
                </div>
              ))}
            </div>
          ) : <p className="mt-4 text-sm text-muted">Visitor counts appear after people read stories.</p>}
        </section>
        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="font-serif text-2xl">Jump to</h2>
          <ul className="mt-3">
            {shortcuts.map((item) => (
              <li key={item.href} className="border-t border-line first:border-t-0">
                <Link href={item.href} className="block py-2.5 hover:text-signal">
                  <span className="block text-sm font-bold">{item.label}</span>
                  <span className="block text-xs text-muted">{item.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Most viewed</h2>
            <Link href="/admin/news" className="text-xs font-bold text-signal">All news</Link>
          </div>
          <ol className="mt-3">
            {stats.most.length ? stats.most.map((story, index) => (
              <li key={story.slug} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-2 border-t border-line py-3 first:border-t-0">
                <span className="font-serif text-lg text-signal">{index + 1}</span>
                <Link href={`/news/${story.slug}`} className="text-sm font-semibold leading-snug hover:text-signal">{story.headline}</Link>
                <span className="text-xs text-muted">{story.views}</span>
              </li>
            )) : <li className="pt-3 text-sm text-muted">No published stories yet.</li>}
          </ol>
        </section>
        <section className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Recent activity</h2>
            {can(access.user.role, "audit.view") ? <Link href="/admin/audit" className="text-xs font-bold text-signal">Audit log</Link> : null}
          </div>
          <ul className="mt-3">
            {stats.activity.length ? stats.activity.map((row) => (
              <li key={row.id} className="border-t border-line py-3 text-sm first:border-t-0">
                <span className="font-bold">{row.actor || "System"}</span>
                <span className="text-muted"> {row.action.split(".").join(" · ")}</span>
                <span className="mt-0.5 block text-xs text-muted">{formatDate(row.createdAt, "en")}</span>
              </li>
            )) : <li className="pt-3 text-sm text-muted">No activity yet.</li>}
          </ul>
        </section>
      </div>

      {can(access.user.role, "sample.delete") ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[#e7c8c7] bg-card px-5 py-4">
          <div>
            <p className="font-bold">Sample stories</p>
            <p className="text-sm text-muted">Development copy. Remove it before the public launch.</p>
          </div>
          <SampleButton />
        </section>
      ) : null}
    </div>
  );
}
