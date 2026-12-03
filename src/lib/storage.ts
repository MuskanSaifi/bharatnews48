import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import sharp from "sharp";

const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_VIDEO = 40 * 1024 * 1024;

export type StoredFile = {
  url: string;
  filename: string;
  mime: string;
  size: number;
  width: number;
  height: number;
  type: "image" | "video";
};

function cloudinaryReady() {
  return Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
}

function signCloudinary(params: Record<string, string>) {
  const secret = process.env.CLOUDINARY_API_SECRET || "";
  const payload = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");
  return createHash("sha1").update(payload + secret).digest("hex");
}

export function cloudinaryPublicId(url: string) {
  const match = url.match(/res\.cloudinary\.com\/[^/]+\/(?:image|video)\/upload\/(.+)$/i);
  if (!match) return "";
  const parts = match[1].split("?")[0].split("/");
  const idParts: string[] = [];
  let started = false;
  for (const part of parts) {
    if (!started && (part.includes(",") || /^v\d+$/.test(part))) continue;
    started = true;
    idParts.push(part);
  }
  return idParts.join("/").replace(/\.[a-z0-9]+$/i, "");
}

const FOLDERS = ["stories", "content", "categories", "ads", "media"] as const;

function uploadFolder(kind: string) {
  const name = kind === "videos" || FOLDERS.includes(kind as (typeof FOLDERS)[number]) ? kind : "media";
  const month = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(0, 7);
  return `${name}/${month}`;
}

async function uploadCloudinary(buffer: Buffer, filename: string, contentType: string, resource: "image" | "video", folder: string) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME || "";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const publicId = filename.replace(/\.[^.]+$/, "");
  const signed = { folder, public_id: publicId, timestamp };
  const body = new FormData();
  body.set("file", new File([new Uint8Array(buffer)], filename, { type: contentType }));
  body.set("api_key", process.env.CLOUDINARY_API_KEY || "");
  body.set("timestamp", timestamp);
  body.set("signature", signCloudinary(signed));
  body.set("folder", folder);
  body.set("public_id", publicId);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${resource}/upload`, { method: "POST", body });
  const data = (await response.json()) as { secure_url?: string; error?: { message?: string } };
  if (!response.ok || !data.secure_url) throw new Error(data.error?.message || "Cloudinary upload failed.");
  return data.secure_url;
}

export async function deleteStored(url: string) {
  if (!url) return false;
  if (url.startsWith("/uploads/")) {
    const relative = decodeURIComponent(url.slice("/uploads/".length)).replace(/\\/g, "/");
    if (!relative || relative.includes("..")) return false;
    await unlink(path.join(process.cwd(), "public", "uploads", relative)).catch(() => undefined);
    return true;
  }
  const publicId = cloudinaryPublicId(url);
  if (!publicId || !cloudinaryReady()) return false;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const resource = url.includes("/video/upload/") ? "video" : "image";
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp,
    api_key: process.env.CLOUDINARY_API_KEY || "",
    signature: signCloudinary({ public_id: publicId, timestamp }),
  });
  const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/${resource}/destroy`, {
    method: "POST",
    body,
  }).catch(() => null);
  if (!response) return false;
  const data = (await response.json().catch(() => null)) as { result?: string } | null;
  return response.ok && (data?.result === "ok" || data?.result === "not found");
}

export async function storeUpload(file: File, folder = "media"): Promise<StoredFile> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const mime = file.type;
  if (mime.startsWith("video/")) return storeVideo(buffer);
  if (mime.startsWith("image/")) return storeImage(buffer, folder);
  throw new Error("Upload a JPG, PNG, WEBP, GIF, MP4, or WEBM file.");
}

async function storeImage(buffer: Buffer, folder = "media"): Promise<StoredFile> {
  if (buffer.length > MAX_IMAGE) throw new Error("Images must be 5 MB or smaller.");
  const pipeline = sharp(buffer, { failOn: "error", limitInputPixels: 40_000_000 }).rotate();
  const meta = await pipeline.metadata();
  if (!meta.format || !["jpeg", "png", "webp", "gif"].includes(meta.format)) {
    throw new Error("Use a JPG, PNG, WEBP, or GIF image.");
  }
  const main = await pipeline.resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  const info = await sharp(main).metadata();
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.webp`;
  const place = uploadFolder(folder);
  const url = cloudinaryReady()
    ? await uploadCloudinary(main, filename, "image/webp", "image", `bharatnews48/${place}`)
    : await saveBuffer(main, `images/${place}/${filename}`, "image/webp");
  return {
    url,
    filename,
    mime: "image/webp",
    size: main.length,
    width: info.width || 0,
    height: info.height || 0,
    type: "image",
  };
}

async function storeVideo(buffer: Buffer): Promise<StoredFile> {
  if (buffer.length > MAX_VIDEO) throw new Error("Videos must be 40 MB or smaller.");
  const isMp4 = buffer.length > 12 && buffer.subarray(4, 8).toString("ascii") === "ftyp";
  const isWebm = buffer.length > 4 && buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
  if (!isMp4 && !isWebm) throw new Error("Use an MP4 or WEBM video.");
  const ext = isMp4 ? "mp4" : "webm";
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  const mime = isMp4 ? "video/mp4" : "video/webm";
  const place = uploadFolder("videos");
  const url = cloudinaryReady()
    ? await uploadCloudinary(buffer, filename, mime, "video", `bharatnews48/${place}`)
    : await saveBuffer(buffer, `videos/${place}/${filename}`, mime);
  return { url, filename, mime, size: buffer.length, width: 0, height: 0, type: "video" };
}

async function saveBuffer(buffer: Buffer, key: string, contentType: string) {
  const safeKey = key.replace(/\\/g, "/").replace(/\.\./g, "");
  if (process.env.S3_BUCKET && process.env.S3_PUBLIC_URL && process.env.S3_ACCESS_KEY_ID) {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
      },
    });
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: safeKey,
        Body: buffer,
        ContentType: contentType,
      }),
    );
    return `${process.env.S3_PUBLIC_URL.replace(/\/$/, "")}/${safeKey}`;
  }
  const absolute = path.join(process.cwd(), "public", "uploads", safeKey);
  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, buffer);
  return `/uploads/${safeKey}`;
}
