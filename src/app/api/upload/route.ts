import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { can } from "@/lib/permissions";
import { db } from "@/lib/db";
import { storeUpload } from "@/lib/storage";
import { Media } from "@/models";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !can(session.user.role, "media.upload")) {
    return NextResponse.json({ error: "You cannot upload files." }, { status: 403 });
  }
  if (!rateLimit(`upload:${session.user.id}`, 30, 10 * 60 * 1000).ok) {
    return NextResponse.json({ error: "Too many uploads." }, { status: 429 });
  }
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  const folder = String(form.get("folder") || "media");
  try {
    const stored = await storeUpload(file, folder);
    await db();
    const doc = await Media.create({ ...stored, alt: String(form.get("alt") || ""), uploadedBy: session.user.id });
    return NextResponse.json({
      id: String(doc._id),
      url: stored.url,
      alt: doc.alt,
      width: stored.width,
      height: stored.height,
      type: stored.type,
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload failed." }, { status: 400 });
  }
}
