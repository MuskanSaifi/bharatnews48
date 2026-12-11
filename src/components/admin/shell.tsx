"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3,
  FileText,
  FolderTree,
  Gauge,
  Images,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquare,
  Mic,
  Newspaper,
  Radio,
  ScrollText,
  Search,
  Settings,
  Shield,
  Tv,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Tutorial } from "@/components/admin/tutorial";
import { logoutAction } from "@/server/actions";
import { canAny, ROLE_LABELS, type Role } from "@/lib/permissions";
import type { SessionUser } from "@/server/guard";

const NAV: { href: string; label: string; permission: string[]; icon: LucideIcon }[] = [
  { href: "/admin", label: "Dashboard", permission: ["dashboard.view"], icon: LayoutDashboard },
  { href: "/admin/news", label: "News", permission: ["news.view", "news.view.own"], icon: Newspaper },
  { href: "/admin/categories", label: "Categories", permission: ["categories.view", "categories.edit", "categories.create"], icon: FolderTree },
  { href: "/admin/reporters", label: "Reporters", permission: ["reporters.view", "reporters.edit", "users.view"], icon: Mic },
  { href: "/admin/editors", label: "Editors", permission: ["news.review", "users.view"], icon: Shield },
  { href: "/admin/media", label: "Media", permission: ["media.view", "media.upload"], icon: Images },
  { href: "/admin/breaking", label: "Breaking", permission: ["breaking.view", "breaking.edit"], icon: Megaphone },
  { href: "/admin/live", label: "Live TV", permission: ["live.view", "live.edit"], icon: Tv },
  { href: "/admin/podcast", label: "Podcast", permission: ["podcast.view", "podcast.edit"], icon: Radio },
  { href: "/admin/ads", label: "Advertisements", permission: ["ads.view", "ads.edit"], icon: FileText },
  { href: "/admin/seo", label: "SEO", permission: ["seo.view", "seo.edit"], icon: Search },
  { href: "/admin/analytics", label: "Analytics", permission: ["analytics.view"], icon: BarChart3 },
  { href: "/admin/pages", label: "Pages", permission: ["pages.view", "pages.edit"], icon: ScrollText },
  { href: "/admin/homepage", label: "Homepage", permission: ["homepage.view", "homepage.edit"], icon: Gauge },
  { href: "/admin/comments", label: "Comments", permission: ["comments.moderate"], icon: MessageSquare },
  { href: "/admin/messages", label: "Inbox", permission: ["messages.view", "messages.edit"], icon: Mail },
  { href: "/admin/users", label: "Users", permission: ["users.view", "users.edit"], icon: Users },
  { href: "/admin/audit", label: "Audit log", permission: ["audit.view"], icon: Shield },
  { href: "/admin/settings", label: "Settings", permission: ["settings.view", "settings.edit"], icon: Settings },
];

export function Forbidden() {
  return (
    <div className="rounded-2xl border border-line bg-card p-8 shadow-[0_16px_40px_rgba(18,21,26,0.05)]">
      <p className="text-xs font-bold tracking-[0.16em] text-signal uppercase">Restricted</p>
      <h1 className="mt-2 font-serif text-4xl">This section is locked</h1>
      <p className="mt-2 max-w-md text-muted">Your role does not include this part of the newsroom.</p>
    </div>
  );
}

export function Shell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const items = NAV.filter((item) => canAny(user.role, item.permission));
  const role = ROLE_LABELS[user.role as Role] || user.role;
  const initial = (user.name || "N").trim().charAt(0).toUpperCase();
  return (
    <div className="min-h-screen bg-[#efeae2] text-ink md:grid md:grid-cols-[268px_minmax(0,1fr)]">
      <aside className={`${open ? "fixed inset-y-0 left-0 z-40 w-[268px]" : "hidden"} border-r border-white/10 bg-[#12151a] text-white md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto`}>
        <div className="flex items-center gap-3 px-5 py-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bharat-logo.jpeg" alt="" className="h-11 w-11 rounded-full bg-white object-cover ring-2 ring-signal" />
          <div>
            <Link href="/admin" className="block font-serif text-xl leading-none">Bharat News</Link>
            <p className="mt-1 text-[11px] font-bold tracking-[0.14em] text-white/50 uppercase">{role}</p>
          </div>
        </div>
        <nav className="grid gap-0.5 px-3 pb-6" data-tour="nav">
          {items.map((item) => {
            const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${active ? "bg-white text-ink font-semibold" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                <Icon size={16} strokeWidth={1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      {open ? <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} /> : null}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line/80 bg-[#efeae2]/90 px-4 py-3 backdrop-blur md:px-8">
          <button type="button" className="rounded-lg border border-line bg-card px-3 py-1.5 text-sm font-semibold md:hidden" onClick={() => setOpen((value) => !value)}>Menu</button>
          <div className="hidden items-center gap-3 md:flex">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-serif text-white">{initial}</span>
            <div>
              <p className="text-sm font-semibold leading-none">{user.name}</p>
              <p className="mt-1 text-xs text-muted">{role}</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <Tutorial />
            <Link href="/" className="rounded-lg border border-line bg-card px-3 py-1.5 font-semibold hover:border-ink">View site</Link>
            <form action={logoutAction}><button className="rounded-lg bg-ink px-3 py-1.5 font-semibold text-white" type="submit">Sign out</button></form>
          </div>
        </header>
        <div className="px-4 py-5 md:px-8 md:py-7">{children}</div>
      </div>
    </div>
  );
}
