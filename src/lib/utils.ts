import { PRODUCTION_SITE_URL } from "@/lib/constants";
import type { Language } from "@/lib/types";

export function siteUrl() {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const local = !configured || /localhost|127\.0\.0\.1/.test(configured);
  if (local && process.env.NODE_ENV === "production") return PRODUCTION_SITE_URL;
  return configured || "http://localhost:3000";
}

export function absoluteUrl(path: string) {
  if (!path) return siteUrl();
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export function isHindi(text: string) {
  return /[\u0900-\u097F]/.test(text);
}

export function headlineFont(text: string) {
  return isHindi(text) ? "font-devanagari" : "font-serif";
}

export function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function readingTime(text: string) {
  const words = stripHtml(text).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function dayKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatDate(iso: string | null | undefined, lang: Language) {
  if (!iso) return "";
  return new Date(iso).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string | null | undefined, lang: Language) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return lang === "hi" ? "अभी" : "Just now";
  if (minutes < 60) return lang === "hi" ? `${minutes} मिनट पहले` : `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return lang === "hi" ? `${hours} घंटे पहले` : `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return lang === "hi" ? `${days} दिन पहले` : `${days}d ago`;
  return formatDate(iso, lang);
}

export function toLocalInput(value?: string | Date | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function fromLocalInput(value: string) {
  if (!value) return null;
  const iso = value.length === 16 ? `${value}:00+05:30` : value;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function youtubeId(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return parsed.pathname.split("/").filter(Boolean)[0] || "";
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      return parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop() || "";
    }
  } catch {
    return "";
  }
  return "";
}

export function youtubeEmbed(url: string) {
  const id = youtubeId(url);
  return /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : "";
}

export function safeStream(url: string): { kind: "youtube" | "file"; src: string } | null {
  if (!url) return null;
  const embed = youtubeEmbed(url);
  if (embed) return { kind: "youtube", src: embed };
  if (url.startsWith("/uploads/videos/")) return { kind: "file", src: url };
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (/\.(m3u8|mp4|webm)(\?|$)/i.test(parsed.pathname)) return { kind: "file", src: parsed.toString() };
  } catch {
    return null;
  }
  return null;
}

export function categoryLabel(category: { name: string; nameHi?: string } | null | undefined, lang: Language) {
  if (!category) return "";
  return lang === "hi" && category.nameHi ? category.nameHi : category.name;
}

export function pageList(current: number, total: number) {
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  return [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
}

export function sourceFromReferrer(referrer: string) {
  if (!referrer) return "direct";
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host.includes("google.")) return "google";
    if (host.includes("facebook.") || host === "fb.com") return "facebook";
    if (host.includes("instagram.")) return "instagram";
    if (host === "t.co" || host.includes("twitter.") || host.includes("x.com")) return "x";
    if (host.includes("youtube.") || host === "youtu.be") return "youtube";
    return host.slice(0, 80);
  } catch {
    return "direct";
  }
}

export function validGaId(value: string) {
  return /^G-[A-Z0-9]+$/.test(value) ? value : "";
}

export function validVerification(value: string) {
  return /^[A-Za-z0-9_-]{8,120}$/.test(value) ? value : "";
}

export function clampPage(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw || 1);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

export function one(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw || "").toString().slice(0, 200);
}
