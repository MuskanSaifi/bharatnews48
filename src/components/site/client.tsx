"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import type { ArticleCard, Language } from "@/lib/types";
import { headlineFont } from "@/lib/utils";

export function MobileMenu({
  links,
  lang,
  labels,
}: {
  links: { href: string; label: string }[];
  lang: Language;
  labels: { menu: string; close: string };
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="p-2 lg:hidden" aria-expanded={open} aria-label={labels.menu} onClick={() => setOpen(true)}>
        <Menu size={22} />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-ink text-white lg:hidden">
          <div className="flex items-center justify-between px-4 py-4">
            <span className="font-serif text-2xl">Bharat News 48</span>
            <button type="button" aria-label={labels.close} onClick={() => setOpen(false)}><X /></button>
          </div>
          <nav className="grid gap-1 px-4 pb-8">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="border-b border-white/10 py-3 text-lg">
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="px-4 text-xs uppercase tracking-[0.16em] text-white/60">{lang === "hi" ? "हिंदी" : "English"}</p>
        </div>
      ) : null}
    </>
  );
}

export function SearchBox({ placeholder, compact = false, nav = false }: { placeholder: string; compact?: boolean; nav?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<{ headline: string; slug: string }[]>([]);
  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const response = await fetch(`/api/search/suggest?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      if (!cancelled) setItems(data.items || []);
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q]);
  return (
    <form action="/search" className={`relative ${nav ? "w-28 sm:w-40" : compact ? "w-full" : "hidden w-64 md:block"}`} role="search">
      <label className="sr-only" htmlFor={compact ? "q-mobile" : "q-desk"}>{placeholder}</label>
      <input
        id={compact ? "q-mobile" : "q-desk"}
        name="q"
        value={q}
        onChange={(event) => {
          const value = event.target.value;
          setQ(value);
          if (value.trim().length < 2) setItems([]);
        }}
        placeholder={placeholder}
        className="w-full border border-line bg-white py-2 pr-10 pl-3 text-sm outline-none"
      />
      <button type="submit" className="absolute top-1.5 right-2 text-ink" aria-label={placeholder}><Search size={18} /></button>
      {items.length ? (
        <ul className="absolute z-30 mt-1 w-full border border-line bg-white shadow-lg">
          {items.map((item) => (
            <li key={item.slug}>
              <Link href={`/news/${item.slug}`} className="block px-3 py-2 text-sm hover:bg-paper" onClick={() => setItems([])}>{item.headline}</Link>
            </li>
          ))}
          <li>
            <button type="submit" className="block w-full px-3 py-2 text-left text-sm font-semibold text-signal" onClick={() => router.push(`/search?q=${encodeURIComponent(q)}`)}>
              Search “{q}”
            </button>
          </li>
        </ul>
      ) : null}
    </form>
  );
}

export function FeaturedSlider({ articles }: { articles: ArticleCard[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (articles.length < 2) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % articles.length), 6500);
    return () => clearInterval(timer);
  }, [articles.length]);
  const article = articles[index];
  if (!article) return null;
  return (
    <div className="relative">
      <Link href={`/news/${article.slug}`} className="group block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#ebe4da] md:aspect-[16/9]">
          {article.featuredImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={article.featuredImage.url} alt={article.featuredImage.alt || article.headline} className="h-full w-full object-cover" />
          ) : null}
        </div>
        <h2 className={`mt-4 text-3xl leading-[1.15] text-ink group-hover:text-signal-dark md:text-5xl ${headlineFont(article.headline)}`}>{article.headline}</h2>
        <p className="mt-3 max-w-3xl text-lg text-muted">{article.excerpt}</p>
      </Link>
      {articles.length > 1 ? (
        <div className="mt-4 flex gap-2" role="tablist" aria-label="Featured stories">
          {articles.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-label={item.headline}
              aria-selected={itemIndex === index}
              onClick={() => setIndex(itemIndex)}
              className={`h-1.5 w-8 ${itemIndex === index ? "bg-signal" : "bg-line"}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ShareBar({ url, title }: { url: string; title: string }) {
  const share = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <a className="border border-line px-3 py-1.5" href={`https://twitter.com/intent/tweet?url=${share}&text=${text}`}>X</a>
      <a className="border border-line px-3 py-1.5" href={`https://www.facebook.com/sharer/sharer.php?u=${share}`}>Facebook</a>
      <a className="border border-line px-3 py-1.5" href={`https://wa.me/?text=${text}%20${share}`}>WhatsApp</a>
      <a className="border border-line px-3 py-1.5" href={`https://t.me/share/url?url=${share}&text=${text}`}>Telegram</a>
    </div>
  );
}

export function ViewBeacon({ path, articleId }: { path: string; articleId?: string }) {
  useEffect(() => {
    const key = `bn-view:${articleId || path}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    const payload = JSON.stringify({ path, articleId, referrer: document.referrer });
    fetch("/api/analytics/hit", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => undefined);
  }, [path, articleId]);
  return null;
}

export function AdLink({ id, imageUrl, alt, href }: { id: string; imageUrl: string; alt: string; href: string }) {
  useEffect(() => {
    fetch("/api/ads/impression", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => undefined);
  }, [id]);
  return (
    <a href={`/api/ads/${id}/click`} className="block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imageUrl} alt={alt || "Advertisement"} className="mx-auto max-h-60 w-full object-contain" data-href={href} />
    </a>
  );
}
