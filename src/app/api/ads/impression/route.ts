import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { Advertisement } from "@/models";

export async function POST(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (!rateLimit(`imp:${ip}`, 80, 60 * 1000).ok) return NextResponse.json({ ok: true });
  const body = await request.json().catch(() => ({}));
  if (!body.id) return NextResponse.json({ ok: false }, { status: 400 });
  await db();
  await Advertisement.updateOne({ _id: body.id, deletedAt: null }, { $inc: { impressions: 1 } });
  return NextResponse.json({ ok: true });
}
