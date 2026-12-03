import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Advertisement } from "@/models";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await db();
  const ad = await Advertisement.findOneAndUpdate({ _id: id, active: true, deletedAt: null }, { $inc: { clicks: 1 } });
  if (!ad?.linkUrl) return NextResponse.redirect(new URL("/", process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"));
  return NextResponse.redirect(ad.linkUrl);
}
