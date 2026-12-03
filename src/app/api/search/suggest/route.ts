import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { suggestArticles } from "@/server/queries";

export async function GET(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (!rateLimit(`suggest:${ip}`, 40, 60 * 1000).ok) return NextResponse.json({ items: [] });
  const q = new URL(request.url).searchParams.get("q") || "";
  const items = await suggestArticles(q);
  return NextResponse.json({ items });
}
