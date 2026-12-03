import Link from "next/link";
import { cmsPath } from "@/lib/constants";
import { t } from "@/lib/i18n";
import type { CategoryDTO, Language, PageDTO, SettingsDTO } from "@/lib/types";
import { isStaff, type Role } from "@/lib/permissions";
import { setLanguage } from "@/server/actions";
import { MobileMenu, SearchBox } from "@/components/site/client";

function SocialIcon({ name }: { name: string }) {
  const common = "h-3.5 w-3.5";
  if (name === "youtube") return <svg viewBox="0 0 24 24" className={common} fill="currentColor" aria-hidden><path d="M23 12.2s0-3.2-.4-4.6c-.2-.9-.9-1.6-1.8-1.8C19.2 5.4 12 5.4 12 5.4s-7.2 0-8.8.4c-.9.2-1.6.9-1.8 1.8C1 9 1 12.2 1 12.2s0 3.2.4 4.6c.2.9.9 1.6 1.8 1.8 1.6.4 8.8.4 8.8.4s7.2 0 8.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.4.4-4.6.4-4.6zM9.8 15.5v-6.6l6.2 3.3-6.2 3.3z" /></svg>;
  if (name === "facebook") return <svg viewBox="0 0 24 24" className={common} fill="currentColor" aria-hidden><path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" /></svg>;
  if (name === "twitter") return <svg viewBox="0 0 24 24" className={common} fill="currentColor" aria-hidden><path d="M17.5 3h3.1l-6.8 7.8L22 21h-6.2l-4.8-6.3L5.7 21H2.6l7.3-8.4L2 3h6.3l4.4 5.8L17.5 3zm-1.1 16.2h1.7L7.7 4.7H5.9l10.5 14.5z" /></svg>;
  if (name === "instagram") return <svg viewBox="0 0 24 24" className={common} fill="currentColor" aria-hidden><path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm10 2H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm-5 3.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 2A1.8 1.8 0 1 0 13.8 12 1.8 1.8 0 0 0 12 10.2zM17.4 6.4a1 1 0 1 1-1 1 1 1 0 0 1 1-1z" /></svg>;
  return <svg viewBox="0 0 24 24" className={common} fill="currentColor" aria-hidden><circle cx="12" cy="12" r="8" /></svg>;
}

function Skyline() {
  return (
    <svg viewBox="0 0 640 84" className="h-16 w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#8ec8ef" />
          <stop offset="55%" stopColor="#f3d7a2" />
          <stop offset="100%" stopColor="#e7b15a" />
        </linearGradient>
      </defs>
      <rect width="640" height="84" fill="url(#sky)" />
      <circle cx="520" cy="28" r="14" fill="#f6c14b" />
      <path fill="#f4efe6" d="M250 84V46h10v-8h8v8h10v38zM258 54h4v6h-4zM268 54h4v6h-4z" />
      <path fill="#f7f3ea" d="M300 84V58h46v26z" />
      <path fill="#efe6d4" d="M318 58c8-16 14-16 22 0z" />
      <rect x="336" y="62" width="8" height="10" fill="#d8c7a2" />
      <path fill="#6d93b5" d="M40 84c20-28 28-36 48-36 8 0 12 6 22 6 16 0 18-16 34-16 20 0 22 24 40 24 12 0 16-10 28-10 18 0 16 22 34 22 14 0 18-12 30-8v18H40z" opacity="0.55" />
      <path fill="#8fb0cc" d="M430 84c10-18 18-24 30-24 8 0 10 8 20 8 14 0 12-20 28-20 18 0 16 28 34 28 10 0 14-8 24-6v14H430z" opacity="0.7" />
    </svg>
  );
}

export function Header({
  settings,
  lang,
  categories,
  breaking,
  showTicker,
  role,
}: {
  settings: SettingsDTO;
  lang: Language;
  categories: CategoryDTO[];
  breaking: { id: string; headline: string; href: string }[];
  showTicker: boolean;
  role?: Role | null;
}) {
  const hi = lang === "hi";
  const nav = [
    { href: "/", label: hi ? "होम" : "Home" },
    { href: "/category/national", label: hi ? "देश" : "National" },
    { href: "/states", label: hi ? "राज्य" : "States" },
    { href: "/category/politics", label: hi ? "राजनीति" : "Politics" },
    { href: "/category/crime", label: hi ? "क्राइम" : "Crime" },
    { href: "/category/business", label: hi ? "बिजनेस" : "Business" },
    { href: "/category/sports", label: hi ? "खेल" : "Sports" },
    { href: "/category/entertainment", label: hi ? "मनोरंजन" : "Entertainment" },
    { href: "/category/technology", label: hi ? "टेक्नोलॉजी" : "Technology" },
    { href: "/category/lifestyle", label: hi ? "लाइफस्टाइल" : "Lifestyle" },
    { href: "/category/education", label: hi ? "शिक्षा" : "Education" },
    { href: "/videos", label: hi ? "वीडियो" : "Videos" },
    { href: "/podcast", label: hi ? "पॉडकास्ट" : "Podcast" },
    { href: "/gallery", label: hi ? "फोटो गैलरी" : "Gallery" },
  ];
  const extra = categories
    .filter((category) => !nav.some((item) => item.href === `/category/${category.slug}`))
    .map((category) => ({ href: `/category/${category.slug}`, label: hi && category.nameHi ? category.nameHi : category.name }));
  const links = [...nav, ...extra, { href: "/live", label: hi ? "लाइव टीवी" : "Live TV" }];
  const ticker = breaking.length ? [...breaking, ...breaking] : [];
  const now = new Date().toLocaleString(hi ? "hi-IN" : "en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  });
  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_rgba(0,0,0,0.06)]">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2">{t(lang, "skip")}</a>
      <div className="border-b border-[#ececec] bg-[#fafafa] text-[12px] text-[#444]">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-3 py-1.5">
          <p>{now} IST</p>
          <div className="flex items-center gap-3">
            <Link href="/about" className="hidden sm:inline">{hi ? "About Us" : "About Us"}</Link>
            <Link href="/contact" className="hidden sm:inline">{hi ? "Contact Us" : "Contact Us"}</Link>
            <Link href="/privacy-policy" className="hidden md:inline">Privacy Policy</Link>
            <span className="hidden h-3 w-px bg-[#ddd] sm:inline" />
            <form action={setLanguage}><input type="hidden" name="lang" value="hi" /><button className={hi ? "font-semibold" : "text-[#888]"} type="submit">हिंदी</button></form>
            <form action={setLanguage}><input type="hidden" name="lang" value="en" /><button className={!hi ? "font-semibold" : "text-[#888]"} type="submit">EN</button></form>
            {role && isStaff(role) ? <Link href="/admin" className="font-semibold text-signal">{t(lang, "newsroom")}</Link> : null}
            <span className="flex items-center gap-1.5">
              {(["youtube", "facebook", "twitter", "instagram"] as const).filter((name) => settings.socials[name]).map((name) => (
                <a key={name} href={settings.socials[name]} aria-label={name} target="_blank" rel="noopener noreferrer" className="grid h-5 w-5 place-items-center rounded-sm bg-[#C10907] text-white"><SocialIcon name={name} /></a>
              ))}
            </span>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-[1240px] items-center gap-3 px-3 py-2 md:grid-cols-[auto_minmax(0,1fr)_auto]">
        <Link href="/" className="shrink-0" aria-label={settings.siteName}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={settings.logoUrl || "/bharat-logo.jpeg"} alt={settings.siteName} className="h-[4.5rem] w-[4.5rem] object-contain md:h-24 md:w-24" />
        </Link>
        <div className="relative hidden overflow-hidden rounded-sm border border-[#f0d7b0] md:block">
          <Skyline />
          <p className="absolute inset-0 grid place-items-center px-4 text-center text-lg font-extrabold text-[#1a1a1a] drop-shadow-sm md:text-2xl">{hi ? "भारत की हर खबर अब एक ही जगह" : "Every story from India, in one place"}</p>
        </div>
        <Link href="/live" className="hidden items-center gap-2 rounded-md bg-[#C10907] px-3 py-2 text-white shadow-sm md:inline-flex">
          <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-black tracking-wide text-[#C10907]">LIVE TV</span>
          <span className="text-sm font-bold leading-tight">{hi ? "देखें लाइव" : "Watch live"}</span>
        </Link>
      </div>
      <nav className="bg-[#C10907] text-white" aria-label="Sections">
        <ul className="mx-auto flex max-w-[1240px] items-center gap-4 overflow-x-auto px-3 py-2 text-[13px] font-semibold">
          <li className="lg:hidden"><MobileMenu links={links} lang={lang} labels={{ menu: "Menu", close: "Close" }} /></li>
          <li className="hidden lg:block"><Link href="/" aria-label={hi ? "होम" : "Home"} className="grid h-7 w-7 place-items-center rounded-full bg-white/15">⌂</Link></li>
          {nav.slice(1).map((item) => (
            <li key={item.href} className="hidden lg:block"><Link href={item.href} className="whitespace-nowrap hover:underline">{item.label}</Link></li>
          ))}
          <li className="ml-auto"><SearchBox placeholder={t(lang, "searchPlaceholder")} nav /></li>
          <li className="lg:hidden"><Link href="/live" className="font-bold">{hi ? "लाइव" : "Live"}</Link></li>
        </ul>
      </nav>
      {showTicker && ticker.length ? (
        <div className="border-b border-[#f0d0d0] bg-white">
          <div className="mx-auto flex max-w-[1240px] items-center">
            <p className="flex shrink-0 items-center gap-1 bg-[#C10907] px-3 py-2 text-sm font-bold text-white">{hi ? "ब्रेकिंग न्यूज" : "Breaking"}</p>
            <div className="ticker min-w-0 flex-1 overflow-hidden text-[#222]">
              <div className="ticker-track">
                {ticker.map((item, index) => (
                  <Link key={`${item.id}-${index}`} href={item.href || "/breaking"} className="px-5 py-2 text-sm font-semibold whitespace-nowrap">
                    <span className="mr-2 text-[#C10907]">•</span>{item.headline}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}

export function Footer({ settings, lang, pages }: { settings: SettingsDTO; lang: Language; pages: PageDTO[] }) {
  const hi = lang === "hi";
  const socials = [
    ["youtube", settings.socials.youtube],
    ["facebook", settings.socials.facebook],
    ["twitter", settings.socials.twitter],
    ["instagram", settings.socials.instagram],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  return (
    <footer className="mt-10 bg-[#141414] text-white">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-5 gap-y-3 px-3 py-4 text-sm">
        <Link href="/" aria-label={settings.siteName} className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={settings.logoUrl || "/bharat-logo.jpeg"} alt={settings.siteName} className="h-14 w-14 rounded-full bg-white object-contain" />
        </Link>
        <Link href="/">{hi ? "होम" : "Home"}</Link>
        <Link href="/about">{hi ? "हमारे बारे में" : "About"}</Link>
        <Link href="/advertise">{hi ? "विज्ञापन" : "Advertise"}</Link>
        <Link href="/contact">{hi ? "संपर्क करें" : "Contact"}</Link>
        {pages.filter((page) => page.footerGroup === "policy").slice(0, 4).map((page) => (
          <Link key={page.id} href={cmsPath(page.slug)}>{page.title}</Link>
        ))}
        <span className="ml-auto flex items-center gap-2">
          <span className="text-xs text-white/70">Follow Us:</span>
          {(socials.length ? socials : [["youtube", ""]]).map(([name, url]) => (
            url ? <a key={name} href={url} className="grid h-6 w-6 place-items-center rounded-sm bg-[#C10907]" aria-label={name} target="_blank" rel="noopener noreferrer"><SocialIcon name={name} /></a> : <span key={name} className="grid h-6 w-6 place-items-center rounded-sm bg-[#C10907]" aria-hidden><SocialIcon name="youtube" /></span>
          ))}
        </span>
      </div>
      <div className="border-t border-white/10 py-3 text-center text-xs text-white/50">© {new Date().getFullYear()} {settings.siteName}. {t(lang, "rights")}</div>
    </footer>
  );
}
