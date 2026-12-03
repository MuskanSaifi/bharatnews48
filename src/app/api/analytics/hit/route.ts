import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { dayKey, sourceFromReferrer } from "@/lib/utils";
import { AnalyticsDaily, Article, VisitorHit } from "@/models";

export async function POST(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const ua = request.headers.get("user-agent") || "";
  if (/bot|spider|crawler|preview|facebookexternalhit|whatsapp/i.test(ua)) return NextResponse.json({ ok: true });
  if (!rateLimit(`hit:${ip}`, 60, 60 * 1000).ok) return NextResponse.json({ ok: true });
  const body = await request.json().catch(() => ({}));
  const path = String(body.path || "").slice(0, 180);
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) return NextResponse.json({ ok: true });
  const day = dayKey();
  const hash = createHash("sha256").update(`${ip}|${ua}|${day}|${process.env.AUTH_SECRET || "bn"}`).digest("hex").slice(0, 32);
  await db();
  const source = sourceFromReferrer(String(body.referrer || "")).replace(/[^a-zA-Z0-9_-]/g, "_");
  let unique = false;
  try {
    await VisitorHit.create({ hash, day });
    unique = true;
  } catch {
    unique = false;
  }
  await AnalyticsDaily.updateOne(
    { day },
    { $inc: { views: 1, visitors: unique ? 1 : 0, [`sources.${source}`]: 1 } },
    { upsert: true },
  );
  if (body.articleId) {
    const article = await Article.findOne({ _id: body.articleId, status: "published", deletedAt: null }).select("category");
    if (article) {
      await Article.updateOne({ _id: article._id }, { $inc: { views: 1 } }, { timestamps: false });
      if (article.category) {
        await AnalyticsDaily.updateOne({ day }, { $inc: { [`categories.${String(article.category)}`]: 1 } });
      }
    }
  }
  return NextResponse.json({ ok: true });
}
