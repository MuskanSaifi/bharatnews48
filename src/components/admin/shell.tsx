"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Tutorial } from "@/components/admin/tutorial";
import { logoutAction } from "@/server/actions";
import { canAny, ROLE_LABELS, type Role } from "@/lib/permissions";
import type { SessionUser } from "@/server/guard";

const NAV = [
  { href: "/admin", label: "Dashboard", permission: ["dashboard.view"] },
  { href: "/admin/news", label: "News", permission: ["news.view", "news.view.own"] },
  { href: "/admin/categories", label: "Categories", permission: ["categories.view", "categories.edit", "categories.create"] },
  { href: "/admin/reporters", label: "Reporters", permission: ["reporters.view", "reporters.edit", "users.view"] },
  { href: "/admin/editors", label: "Editors", permission: ["news.review", "users.view"] },
  { href: "/admin/media", label: "Media", permission: ["media.view", "media.upload"] },
  { href: "/admin/breaking", label: "Breaking", permission: ["breaking.view", "breaking.edit"] },
  { href: "/admin/live", label: "Live TV", permission: ["live.view", "live.edit"] },
  { href: "/admin/podcast", label: "Podcast", permission: ["podcast.view", "podcast.edit"] },
  { href: "/admin/ads", label: "Advertisements", permission: ["ads.view", "ads.edit"] },
  { href: "/admin/seo", label: "SEO", permission: ["seo.view", "seo.edit"] },
  { href: "/admin/analytics", label: "Analytics", permission: ["analytics.view"] },
  { href: "/admin/pages", label: "Pages", permission: ["pages.view", "pages.edit"] },
  { href: "/admin/homepage", label: "Homepage", permission: ["homepage.view", "homepage.edit"] },
  { href: "/admin/comments", label: "Comments", permission: ["comments.moderate"] },
  { href: "/admin/messages", label: "Inbox", permission: ["messages.view", "messages.edit"] },
  { href: "/admin/users", label: "Users", permission: ["users.view", "users.edit"] },
  { href: "/admin/audit", label: "Audit log", permission: ["audit.view"] },
  { href: "/admin/settings", label: "Settings", permission: ["settings.view", "settings.edit"] },
];

export function Forbidden() {
  return <div className="border border-line bg-white p-6"><h1 className="font-serif text-3xl">This section is locked</h1><p className="mt-2 text-muted">Your role does not include this part of the newsroom.</p></div>;
}

export function Shell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const items = NAV.filter((item) => canAny(user.role, item.permission));
  const role = ROLE_LABELS[user.role as Role] || user.role;
  return (
    <div className="min-h-screen bg-[#f6f7f9] text-ink md:grid md:grid-cols-[250px_minmax(0,1fr)]">
      <aside className={`${open ? "block" : "hidden"} bg-[#141414] text-white md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto`}>
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bharat-logo.jpeg" alt="" className="h-11 w-11 rounded-full bg-white" />
          <div>
            <Link href="/admin" className="block text-lg font-extrabold">Newsroom</Link>
            <p className="text-xs text-white/60">{role}</p>
          </div>
        </div>
        <nav className="grid py-2" data-tour="nav">
          {items.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`border-l-4 px-4 py-2 text-sm ${active ? "border-signal bg-white/10 font-semibold" : "border-transparent hover:bg-white/10"}`}>{item.label}</Link>
            );
          })}
        </nav>
      </aside>
      <div>
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eee] bg-white px-4 py-3">
          <button type="button" className="text-sm font-semibold md:hidden" onClick={() => setOpen((value) => !value)}>Menu</button>
          <p className="hidden text-sm text-muted md:block">{user.name}</p>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <Tutorial />
            <Link href="/" className="font-semibold hover:text-signal">View site</Link>
            <form action={logoutAction}><button className="font-semibold text-signal" type="submit">Sign out</button></form>
          </div>
        </header>
        <div className="p-4 md:p-6">{children}</div>
      </div>
    </div>
  );
}
