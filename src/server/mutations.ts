import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { clearMemo } from "@/lib/cache";
import { RESERVED_SLUGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { can } from "@/lib/permissions";
import { makeSlug } from "@/lib/slug";
import { sanitizeArticle } from "@/lib/sanitize";
import type { ActionResult, ArticleInput } from "@/lib/types";
import { fromLocalInput, readingTime, safeStream, stripHtml, escapeRegex } from "@/lib/utils";
import {
  adSchema,
  articleSchema,
  breakingSchema,
  categorySchema,
  commentSchema,
  contactSchema,
  liveSchema,
  newsletterSchema,
  podcastSchema,
  pageSchema,
  registerSchema,
  settingsSchema,
  userSchema,
} from "@/lib/validators";
import {
  Advertisement,
  Article,
  BreakingItem,
  Category,
  CmsPage,
  Comment,
  ContactMessage,
  LiveStream,
  Location,
  Media,
  Podcast,
  SiteSettings,
  Subscriber,
  User,
} from "@/models";
import { writeAudit } from "@/server/audit";
import { requirePermission, type SessionUser } from "@/server/guard";
import { deleteStored } from "@/lib/storage";
import { defaultSettings } from "@/lib/constants";

function issues(error: { issues: { path: (string | number)[]; message: string }[] }) {
  return error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
}

function fail(error: string, extra?: { path: string; message: string }[]): ActionResult<never> {
  return { ok: false, error, issues: extra };
}

function ok<T>(data?: T, message?: string): ActionResult<T> {
  return { ok: true, data, message };
}

function oid(value?: string) {
  return value && mongoose.isValidObjectId(value) ? value : "";
}

function safeLink(url: string) {
  if (!url) return "";
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.toString();
  } catch {
    return "";
  }
  return "";
}

function strongPassword(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

async function uniqueArticleSlug(base: string, ignoreId?: string) {
  let slug = base || makeSlug("story");
  if (RESERVED_SLUGS.has(slug)) slug = `${slug}-story`;
  let n = 2;
  while (await Article.exists({ slug, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) })) {
    slug = `${base}-${n++}`.slice(0, 160);
  }
  return slug;
}

function refreshPublic(slug?: string) {
  revalidatePath("/");
  revalidatePath("/latest");
  revalidatePath("/breaking");
  revalidatePath("/videos");
  revalidatePath("/gallery");
  revalidatePath("/search");
  if (slug) revalidatePath(`/news/${slug}`);
}

function articleAssetUrls(doc: { featuredImage?: { url?: string } | null; gallery?: { url?: string }[]; content?: string; videoUrl?: string }) {
  const urls = new Set<string>();
  if (doc.featuredImage?.url) urls.add(doc.featuredImage.url);
  for (const image of doc.gallery || []) if (image?.url) urls.add(image.url);
  const html = String(doc.content || "");
  for (const match of html.matchAll(/src=["']([^"']+)["']/g)) urls.add(match[1]);
  if (doc.videoUrl && (doc.videoUrl.startsWith("/uploads/") || doc.videoUrl.includes("res.cloudinary.com"))) urls.add(doc.videoUrl);
  return [...urls];
}

async function releaseAssets(urls: string[], articleIds: string[]) {
  for (const url of urls) {
    if (!url.startsWith("/uploads/") && !url.includes("res.cloudinary.com")) continue;
    const used = await Article.exists({
      _id: { $nin: articleIds },
      deletedAt: null,
      $or: [{ "featuredImage.url": url }, { "gallery.url": url }, { videoUrl: url }, { content: new RegExp(escapeRegex(url)) }],
    });
    const categoryUses = await Category.exists({ deletedAt: null, image: url });
    if (used || categoryUses) continue;
    const removed = await deleteStored(url);
    if (removed) await Media.updateMany({ url, deletedAt: null }, { $set: { deletedAt: new Date() } });
  }
}

function droppedAssetUrls(previous: string[], next: string[]) {
  const keep = new Set(next);
  return previous.filter((url) => !keep.has(url));
}

export async function saveArticle(input: ArticleInput): Promise<ActionResult<{ id: string; slug: string }>> {
  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the story fields.", issues(parsed.error));
  const data = parsed.data;
  const gate = await requirePermission(["news.create", "news.edit", "news.edit.own", "news.seo"]);
  if (!gate.ok) return fail(gate.error);
  const user = gate.user;
  await db();

  const article = data.id ? await Article.findOne({ _id: oid(data.id), deletedAt: null }) : null;
  if (data.id && !article) return fail("Story not found.");

  const isEditor = can(user.role, "news.edit");
  const isSeo = user.role === "seo";
  const owns = article ? String(article.author || "") === user.id : true;
  if (!article && !can(user.role, "news.create") && !isEditor) return fail("You cannot create stories.");
  if (article && !isEditor && !isSeo && !(can(user.role, "news.edit.own") && owns)) {
    return fail("You can only edit your own stories.");
  }
  if (article && !isEditor && !isSeo && !["draft", "rejected", "pending_review"].includes(article.status)) {
    return fail("Published stories can only be changed by an editor.");
  }

  if (isSeo) {
    if (!article) return fail("Choose a story before editing SEO.");
    if (data.intent !== "save") return fail("SEO managers can update metadata only.");
    article.seoTitle = data.seoTitle || "";
    article.seoDescription = data.seoDescription || "";
    article.focusKeyword = data.focusKeyword || "";
    article.canonicalUrl = data.canonicalUrl ? safeLink(data.canonicalUrl) : "";
    if (data.slug) {
      const nextSlug = await uniqueArticleSlug(makeSlug(data.slug), String(article._id));
      if (nextSlug !== article.slug) {
        article.previousSlugs = [...new Set([...(article.previousSlugs || []), article.slug])];
        article.slug = nextSlug;
      }
    }
    if (article.featuredImage && data.featuredImage) article.featuredImage.alt = data.featuredImage.alt || "";
    await article.save();
    await writeAudit({ userId: user.id, actor: user.name || "", action: "seo.update", entity: "article", entityId: String(article._id) });
    refreshPublic(article.slug);
    return ok({ id: String(article._id), slug: article.slug }, "SEO details saved.");
  }

  let status = article?.status || "draft";
  if (data.intent === "submit") {
    if (!can(user.role, "news.submit") && !isEditor) return fail("You cannot submit stories for review.");
    status = "pending_review";
  } else if (data.intent === "approve") {
    if (!can(user.role, "news.review")) return fail("You cannot approve stories.");
    status = "approved";
  } else if (data.intent === "reject") {
    if (!can(user.role, "news.review")) return fail("You cannot reject stories.");
    if (!data.rejectionReason) return fail("Add a reason before rejecting.");
    status = "rejected";
  } else if (data.intent === "correction") {
    if (!can(user.role, "news.review")) return fail("You cannot request corrections.");
    if (!data.editorNote) return fail("Tell the reporter what needs to change.");
    status = "draft";
  } else if (data.intent === "publish") {
    if (!can(user.role, "news.publish")) return fail("You cannot publish stories.");
    status = "published";
  } else if (data.intent === "schedule") {
    if (!can(user.role, "news.schedule")) return fail("You cannot schedule stories.");
    status = "scheduled";
  } else if (data.intent === "archive") {
    const ownDraft = Boolean(article && owns && ["draft", "rejected"].includes(String(article.status)) && can(user.role, "news.delete.own"));
    if (!can(user.role, "news.delete") && !isEditor && !ownDraft) return fail("You cannot archive stories.");
    if (ownDraft && !can(user.role, "news.delete") && article) {
      await releaseAssets(articleAssetUrls(article), [String(article._id)]);
      article.deletedAt = new Date();
      await article.save();
      await writeAudit({ userId: user.id, actor: user.name || "", action: "article.delete.own", entity: "article", entityId: String(article._id) });
      refreshPublic(article.slug);
      return ok({ id: String(article._id), slug: article.slug }, "Draft deleted.");
    }
    status = "archived";
  } else if (!article) {
    status = "draft";
  } else if (!isEditor) {
    status = article.status === "rejected" ? "draft" : article.status;
  }

  const content = sanitizeArticle(data.content || "");
  const plain = stripHtml(content);
  if (["published", "scheduled", "approved"].includes(status)) {
    if (plain.length < 40) return fail("Add the full story before this status.");
    if (!data.excerpt || data.excerpt.trim().length < 10) return fail("Add a short description.");
    if (!oid(data.categoryId)) return fail("Choose a category.");
  }
  let scheduledAt = article?.scheduledAt || null;
  if (status === "scheduled") {
    scheduledAt = fromLocalInput(data.scheduledAt || "");
    if (!scheduledAt || scheduledAt.getTime() < Date.now() - 60_000) return fail("Choose a future date and time. Times are India Standard Time.");
  }
  if (data.videoUrl && !safeStream(data.videoUrl)) return fail("Video URL must be a YouTube link or an MP4/HLS address.");
  if (data.canonicalUrl && !safeLink(data.canonicalUrl)) return fail("Canonical URL must start with https:// or /.");

  const slug = await uniqueArticleSlug(makeSlug(data.slug || data.headline), article ? String(article._id) : undefined);
  const canFlag = can(user.role, "news.publish") || can(user.role, "news.review");
  const author = isEditor && oid(data.authorId) ? data.authorId : article?.author || user.id;
  const payload = {
    headline: data.headline,
    slug,
    excerpt: data.excerpt || "",
    content,
    contentText: plain,
    featuredImage: data.featuredImage?.url ? data.featuredImage : null,
    gallery: (data.gallery || []).filter((image) => image.url).slice(0, 20),
    videoUrl: data.videoUrl || "",
    category: oid(data.categoryId) || null,
    subcategory: oid(data.subcategoryId) || null,
    state: data.state || "",
    city: data.city || "",
    author,
    tags: [...new Set((data.tags || []).map((tag) => tag.trim()).filter(Boolean))].slice(0, 15),
    seoTitle: data.seoTitle || "",
    seoDescription: data.seoDescription || "",
    focusKeyword: data.focusKeyword || "",
    canonicalUrl: data.canonicalUrl ? safeLink(data.canonicalUrl) : "",
    language: data.language,
    status,
    scheduledAt: status === "scheduled" ? scheduledAt : article?.scheduledAt || null,
    readingTime: readingTime(plain || data.headline),
    editorNote: data.editorNote || "",
    rejectionReason: status === "rejected" ? data.rejectionReason || "" : "",
    publicCorrection: data.publicCorrection || "",
    correctionRequested: data.intent === "correction",
    isFeatured: canFlag ? Boolean(data.isFeatured) : Boolean(article?.isFeatured),
    isBreaking: canFlag ? Boolean(data.isBreaking) : Boolean(article?.isBreaking),
    isTrending: canFlag ? Boolean(data.isTrending) : Boolean(article?.isTrending),
    isEditorsPick: canFlag ? Boolean(data.isEditorsPick) : Boolean(article?.isEditorsPick),
  };

  const previousUrls = article ? articleAssetUrls(article) : [];
  const doc = article || new Article();
  if (article && article.slug !== slug) {
    doc.previousSlugs = [...new Set([...(article.previousSlugs || []), article.slug])];
  }
  if (status === "published" && !doc.publishedAt) doc.publishedAt = new Date();
  if (["approve", "publish", "schedule", "reject", "correction"].includes(data.intent)) doc.editor = user.id;
  Object.assign(doc, payload);
  await doc.save();
  if (previousUrls.length) {
    await releaseAssets(droppedAssetUrls(previousUrls, articleAssetUrls(payload)), [String(doc._id)]);
  }
  if (data.state) {
    const stateSlug = makeSlug(data.state);
    await Location.updateOne({ type: "state", slug: stateSlug }, { $setOnInsert: { type: "state", name: data.state, slug: stateSlug } }, { upsert: true });
  }
  if (data.city) {
    const citySlug = makeSlug(data.city);
    await Location.updateOne(
      { type: "city", slug: citySlug },
      { $setOnInsert: { type: "city", name: data.city, slug: citySlug, state: data.state || "" } },
      { upsert: true },
    );
  }
  await writeAudit({ userId: user.id, actor: user.name || "", action: `article.${data.intent}`, entity: "article", entityId: String(doc._id) });
  refreshPublic(doc.slug);
  const note =
    data.intent === "publish" ? "Published. This story is live on the website."
    : data.intent === "schedule" ? "Scheduled. It goes live at the chosen time."
    : data.intent === "submit" ? "Sent for review. It is not public yet."
    : data.intent === "approve" ? "Approved. Press Publish to put it on the website."
    : data.intent === "archive" ? "Archived. It is off the website."
    : data.intent === "reject" ? "Rejected and sent back."
    : data.intent === "correction" ? "Sent back for correction."
    : "Draft saved. It is not on the website yet.";
  return ok({ id: String(doc._id), slug: doc.slug }, note);
}

export async function bulkArticleAction(ids: string[], action: "publish" | "archive" | "delete" | "restore") {
  const permission = action === "publish" ? "news.publish" : action === "restore" ? "news.delete" : "news.delete";
  const gate = await requirePermission(permission);
  if (!gate.ok) return fail(gate.error);
  await db();
  const clean = ids.filter((id) => oid(id)).slice(0, 100);
  if (action === "delete") {
    const docs = await Article.find({ _id: { $in: clean } }).select("featuredImage gallery content videoUrl");
    const urls = docs.flatMap((doc) => articleAssetUrls(doc));
    await releaseAssets(urls, clean);
    await Article.updateMany({ _id: { $in: clean } }, { $set: { deletedAt: new Date() } });
  }
  if (action === "restore") await Article.updateMany({ _id: { $in: clean } }, { $set: { deletedAt: null, status: "draft" } });
  if (action === "archive") await Article.updateMany({ _id: { $in: clean }, deletedAt: null }, { $set: { status: "archived" } });
  if (action === "publish") {
    await Article.updateMany(
      { _id: { $in: clean }, deletedAt: null, contentText: { $ne: "" } },
      { $set: { status: "published" }, $currentDate: { publishedAt: true } },
    );
  }
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: `article.bulk.${action}`, entity: "article", meta: { count: clean.length } });
  refreshPublic();
  return ok(undefined, "Bulk action applied.");
}

export async function removeSampleContent() {
  const gate = await requirePermission("sample.delete");
  if (!gate.ok) return fail(gate.error);
  await db();
  const samples = await Article.find({ isSample: true }).select("slug featuredImage gallery content videoUrl");
  const urls = samples.flatMap((article) => articleAssetUrls(article));
  await Comment.deleteMany({ article: { $in: samples.map((article) => article._id) } });
  await BreakingItem.deleteMany({ href: { $in: samples.map((article) => `/news/${article.slug}`) } });
  const result = await Article.deleteMany({ isSample: true });
  await releaseAssets(urls, samples.map((article) => String(article._id)));
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "sample.delete", entity: "article", meta: { count: result.deletedCount } });
  refreshPublic();
  return ok(undefined, `Removed ${result.deletedCount} sample stories.`);
}

export async function saveCategory(input: unknown) {
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return fail("Please check the category.", issues(parsed.error));
  const allowed = await requirePermission(["categories.create", "categories.edit"]);
  if (!allowed.ok) return fail(allowed.error);
  await db();
  const data = parsed.data;
  const slug = makeSlug(data.slug || data.name);
  if (RESERVED_SLUGS.has(slug)) return fail("That address is reserved.");
  const existing = data.id ? await Category.findOne({ _id: oid(data.id), deletedAt: null }) : null;
  if (await Category.exists({ slug, deletedAt: null, ...(existing ? { _id: { $ne: existing._id } } : {}) })) {
    return fail("A category with this URL already exists.");
  }
  const doc = existing || new Category();
  const previousImage = String(existing?.image || "");
  Object.assign(doc, {
    name: data.name,
    nameHi: data.nameHi || "",
    slug,
    description: data.description || "",
    image: data.image || "",
    parent: oid(data.parentId) || null,
    seoTitle: data.seoTitle || "",
    seoDescription: data.seoDescription || "",
    order: data.order || 0,
    showInMenu: data.showInMenu !== false,
    showOnHomepage: Boolean(data.showOnHomepage),
  });
  if (doc.parent && String(doc.parent) === String(doc._id)) return fail("A category cannot be its own parent.");
  await doc.save();
  if (previousImage && previousImage !== String(doc.image || "")) await releaseAssets([previousImage], []);
  clearMemo("menu");
  await writeAudit({ userId: allowed.user.id, actor: allowed.user.name || "", action: "category.save", entity: "category", entityId: String(doc._id) });
  revalidatePath("/");
  return ok({ id: String(doc._id) }, "Category saved.");
}

export async function deleteCategory(id: string) {
  const gate = await requirePermission("categories.delete");
  if (!gate.ok) return fail(gate.error);
  await db();
  const category = await Category.findOne({ _id: id, deletedAt: null });
  if (!category) return fail("Category not found.");
  const count = await Article.countDocuments({ $or: [{ category: id }, { subcategory: id }], deletedAt: null });
  if (count) return fail("Move stories out of this category before deleting it.");
  const image = String(category.image || "");
  category.deletedAt = new Date();
  category.showInMenu = false;
  category.showOnHomepage = false;
  await category.save();
  if (image) await releaseAssets([image], []);
  clearMemo("menu");
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "category.delete", entity: "category", entityId: id });
  revalidatePath("/");
  return ok(undefined, "Category deleted.");
}

export async function saveUser(input: unknown) {
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the account.", issues(parsed.error));
  const data = parsed.data;
  const gate = await requirePermission(["users.create", "users.edit", "reporters.create", "reporters.edit"]);
  if (!gate.ok) return fail(gate.error);
  const actor = gate.user;
  if (data.role === "superadmin" && actor.role !== "superadmin") return fail("Only a super admin can assign that role.");
  await db();
  const existing = data.id ? await User.findOne({ _id: oid(data.id), deletedAt: null }).select("+passwordHash") : null;
  if (data.id && !existing) return fail("Account not found.");
  if (existing?.role === "superadmin" && actor.role !== "superadmin") return fail("That account is protected.");
  if (existing && String(existing._id) === actor.id && data.role !== actor.role) return fail("You cannot change your own role.");
  if (existing && String(existing._id) === actor.id && data.active === false) return fail("You cannot deactivate your own account.");
  if (existing?.role === "superadmin" && (data.role !== "superadmin" || data.active === false)) {
    const others = await User.countDocuments({ role: "superadmin", active: true, deletedAt: null, _id: { $ne: existing._id } });
    if (!others) return fail("Keep at least one active super admin.");
  }
  const email = data.email.toLowerCase();
  if (await User.exists({ email, deletedAt: null, ...(existing ? { _id: { $ne: existing._id } } : {}) })) {
    return fail("An account with this email already exists.");
  }
  if (!existing && !data.password) return fail("Set a password for the new account.");
  if (data.password && !strongPassword(data.password)) return fail("Use at least 8 characters with a letter and a number.");
  const doc = existing || new User();
  doc.name = data.name;
  doc.email = email;
  doc.role = data.role;
  doc.active = data.active !== false;
  doc.phone = data.phone || "";
  doc.bio = data.bio || "";
  doc.photo = data.photo || "";
  doc.designation = data.designation || "";
  doc.state = data.state || "";
  doc.city = data.city || "";
  doc.slug = await uniqueUserSlug(makeSlug(data.slug || data.name), existing ? String(existing._id) : undefined);
  if (data.password) doc.passwordHash = await bcrypt.hash(data.password, 12);
  await doc.save();
  await writeAudit({ userId: actor.id, actor: actor.name || "", action: "user.save", entity: "user", entityId: String(doc._id), meta: { role: doc.role } });
  return ok({ id: String(doc._id) }, "Account saved.");
}

async function uniqueUserSlug(base: string, ignoreId?: string) {
  let slug = base;
  let n = 2;
  while (await User.exists({ slug, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) })) slug = `${base}-${n++}`;
  return slug;
}

export async function setUserActive(id: string, active: boolean) {
  const gate = await requirePermission(["users.edit", "reporters.edit"]);
  if (!gate.ok) return fail(gate.error);
  if (gate.user.id === id) return fail("You cannot change your own status here.");
  await db();
  const user = await User.findOne({ _id: oid(id), deletedAt: null });
  if (!user) return fail("Account not found.");
  if (user.role === "superadmin" && gate.user.role !== "superadmin") return fail("That account is protected.");
  user.active = active;
  await user.save();
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: active ? "user.activate" : "user.deactivate", entity: "user", entityId: id });
  return ok(undefined, active ? "Account activated." : "Account deactivated.");
}

export async function saveBreaking(input: unknown) {
  const parsed = breakingSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the ticker item.", issues(parsed.error));
  const gate = await requirePermission("breaking.edit");
  if (!gate.ok) return fail(gate.error);
  await db();
  const data = parsed.data;
  const doc = data.id ? await BreakingItem.findOne({ _id: oid(data.id), deletedAt: null }) : new BreakingItem();
  if (!doc) return fail("Ticker item not found.");
  Object.assign(doc, {
    headline: data.headline,
    href: data.href ? safeLink(data.href) : "",
    priority: data.priority || 0,
    startsAt: fromLocalInput(data.startsAt || ""),
    endsAt: fromLocalInput(data.endsAt || ""),
    active: data.active !== false,
    language: data.language,
  });
  await doc.save();
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "breaking.save", entity: "breaking", entityId: String(doc._id) });
  revalidatePath("/");
  return ok(undefined, "Breaking ticker saved.");
}

export async function deleteBreaking(id: string) {
  const gate = await requirePermission("breaking.delete");
  if (!gate.ok) return fail(gate.error);
  await db();
  await BreakingItem.updateOne({ _id: id }, { $set: { deletedAt: new Date(), active: false } });
  revalidatePath("/");
  return ok(undefined, "Ticker item removed.");
}

export async function saveLive(input: unknown) {
  const parsed = liveSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the live stream.", issues(parsed.error));
  const gate = await requirePermission("live.edit");
  if (!gate.ok) return fail(gate.error);
  const data = parsed.data;
  if ((data.active || data.isLive) && data.streamUrl && !safeStream(data.streamUrl)) {
    return fail("Use a YouTube link or an HTTPS stream ending in .m3u8 or .mp4.");
  }
  await db();
  if (data.active) await LiveStream.updateMany({ _id: { $ne: oid(data.id) || undefined } }, { $set: { active: false } });
  const doc = data.id ? await LiveStream.findById(oid(data.id)) : new LiveStream();
  if (!doc) return fail("Stream not found.");
  Object.assign(doc, {
    title: data.title,
    description: data.description || "",
    streamUrl: data.streamUrl || "",
    active: Boolean(data.active),
    isLive: Boolean(data.isLive),
    thumbnail: data.thumbnail || "",
  });
  await doc.save();
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "live.save", entity: "live", entityId: String(doc._id) });
  revalidatePath("/live");
  revalidatePath("/");
  return ok(undefined, "Live TV saved.");
}

export async function savePodcast(input: unknown) {
  const parsed = podcastSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the podcast.", issues(parsed.error));
  const gate = await requirePermission("podcast.edit");
  if (!gate.ok) return fail(gate.error);
  const data = parsed.data;
  const stream = safeStream(data.youtubeUrl);
  if (!stream || stream.kind !== "youtube") return fail("Paste a YouTube link, such as https://www.youtube.com/watch?v=...");
  await db();
  const doc = data.id ? await Podcast.findOne({ _id: oid(data.id), deletedAt: null }) : new Podcast();
  if (!doc) return fail("Podcast not found.");
  Object.assign(doc, {
    title: data.title,
    description: data.description || "",
    youtubeUrl: data.youtubeUrl,
    published: data.published !== false,
  });
  await doc.save();
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "podcast.save", entity: "podcast", entityId: String(doc._id) });
  revalidatePath("/podcast");
  return ok(undefined, "Podcast saved.");
}

export async function deletePodcast(id: string) {
  const gate = await requirePermission("podcast.edit");
  if (!gate.ok) return fail(gate.error);
  await db();
  await Podcast.updateOne({ _id: id }, { $set: { deletedAt: new Date(), published: false } });
  revalidatePath("/podcast");
  return ok(undefined, "Podcast removed.");
}

export async function saveAd(input: unknown) {
  const parsed = adSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the advertisement.", issues(parsed.error));
  const gate2 = await requirePermission(["ads.create", "ads.edit"]);
  if (!gate2.ok) return fail(gate2.error);
  const data = parsed.data;
  if (!safeLink(data.linkUrl) || !safeLink(data.imageUrl) && !data.imageUrl.startsWith("/uploads/")) {
    if (!data.imageUrl.startsWith("/uploads/") && !safeLink(data.imageUrl)) return fail("Use an uploaded image or an https image.");
  }
  if (!safeLink(data.linkUrl)) return fail("Advertisement link must start with https:// or /.");
  await db();
  const doc = data.id ? await Advertisement.findOne({ _id: oid(data.id), deletedAt: null }) : new Advertisement();
  if (!doc) return fail("Advertisement not found.");
  Object.assign(doc, {
    name: data.name,
    placement: data.placement,
    imageUrl: data.imageUrl,
    linkUrl: safeLink(data.linkUrl),
    alt: data.alt || data.name,
    startsAt: fromLocalInput(data.startsAt || ""),
    endsAt: fromLocalInput(data.endsAt || ""),
    active: data.active !== false,
  });
  await doc.save();
  await writeAudit({ userId: gate2.user.id, actor: gate2.user.name || "", action: "ad.save", entity: "ad", entityId: String(doc._id) });
  revalidatePath("/");
  return ok(undefined, "Advertisement saved.");
}

export async function deleteAd(id: string) {
  const gate = await requirePermission("ads.delete");
  if (!gate.ok) return fail(gate.error);
  await db();
  await Advertisement.updateOne({ _id: id }, { $set: { deletedAt: new Date(), active: false } });
  revalidatePath("/");
  return ok(undefined, "Advertisement removed.");
}

export async function savePage(input: unknown) {
  const parsed = pageSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the page.", issues(parsed.error));
  const gate = await requirePermission("pages.edit");
  if (!gate.ok) return fail(gate.error);
  await db();
  const data = parsed.data;
  const slug = makeSlug(data.slug || data.title);
  if (RESERVED_SLUGS.has(slug)) return fail("That address is reserved.");
  const existing = data.id ? await CmsPage.findOne({ _id: oid(data.id), deletedAt: null }) : null;
  if (await CmsPage.exists({ slug, deletedAt: null, ...(existing ? { _id: { $ne: existing._id } } : {}) })) {
    return fail("A page with this URL already exists.");
  }
  const doc = existing || new CmsPage();
  Object.assign(doc, {
    title: data.title,
    slug,
    content: sanitizeArticle(data.content || ""),
    seoTitle: data.seoTitle || "",
    seoDescription: data.seoDescription || "",
    showInFooter: data.showInFooter !== false,
    footerGroup: data.footerGroup || "company",
    status: data.status,
  });
  await doc.save();
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "page.save", entity: "page", entityId: String(doc._id) });
  revalidatePath("/");
  return ok({ id: String(doc._id), slug }, "Page saved.");
}

export async function saveSettings(input: unknown) {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the settings.", issues(parsed.error));
  const seoOnly = !(await requirePermission("settings.edit")).ok;
  const gate = await requirePermission(seoOnly ? "seo.edit" : ["settings.edit", "seo.edit"]);
  if (!gate.ok) return fail(gate.error);
  await db();
  const data = parsed.data;
  const doc = (await SiteSettings.findOne({ key: "site" })) || new SiteSettings({ key: "site", ...defaultSettings() });
  if (seoOnly) {
    doc.seo = data.seo;
    doc.gaMeasurementId = data.gaMeasurementId || "";
  } else {
    const { homepageSections, ...rest } = data;
    Object.assign(doc, rest);
    if (homepageSections?.length) doc.homepageSections = homepageSections;
    doc.key = "site";
  }
  if (data.gaMeasurementId && !/^G-[A-Z0-9]+$/.test(data.gaMeasurementId)) {
    return fail("Google Analytics ID should look like G-XXXXXXX.");
  }
  await doc.save();
  clearMemo("settings");
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "settings.save", entity: "settings" });
  revalidatePath("/", "layout");
  return ok(undefined, "Settings saved.");
}

export async function saveHomepage(sections: { key: string; visible: boolean; order: number }[]) {
  const gate = await requirePermission("homepage.edit");
  if (!gate.ok) return fail(gate.error);
  await db();
  const doc = (await SiteSettings.findOne({ key: "site" })) || new SiteSettings({ key: "site", ...defaultSettings() });
  doc.homepageSections = sections;
  await doc.save();
  clearMemo("settings");
  revalidatePath("/");
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "homepage.save", entity: "settings" });
  return ok(undefined, "Homepage layout saved.");
}

export async function moderateComment(id: string, status: "approved" | "rejected" | "spam" | "pending") {
  const gate = await requirePermission("comments.moderate");
  if (!gate.ok) return fail(gate.error);
  await db();
  await Comment.updateOne({ _id: oid(id) }, { $set: { status } });
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: `comment.${status}`, entity: "comment", entityId: id });
  return ok(undefined, "Comment updated.");
}

export async function setMessageStatus(id: string, status: "new" | "read" | "archived") {
  const gate = await requirePermission("messages.edit");
  if (!gate.ok) {
    const view = await requirePermission("messages.view");
    if (!view.ok || status !== "read") return fail(view.ok ? "You cannot change this message." : view.error);
  }
  const actor = (await requirePermission(["messages.edit", "messages.view"]));
  if (!actor.ok) return fail(actor.error);
  await db();
  await ContactMessage.updateOne({ _id: oid(id) }, { $set: { status } });
  return ok(undefined, "Message updated.");
}

export async function updateMedia(id: string, alt: string, showInGallery: boolean) {
  const gate = await requirePermission(["media.edit", "media.upload"]);
  if (!gate.ok) return fail(gate.error);
  await db();
  const media = await Media.findOne({ _id: oid(id), deletedAt: null });
  if (!media) return fail("File not found.");
  if (!can(gate.user.role, "media.edit") && String(media.uploadedBy || "") !== gate.user.id) {
    return fail("You can only edit your own uploads.");
  }
  media.alt = alt.slice(0, 300);
  media.showInGallery = showInGallery;
  await media.save();
  return ok(undefined, "Media updated.");
}

export async function deleteMedia(id: string) {
  const gate = await requirePermission(["media.delete", "media.delete.own"]);
  if (!gate.ok) return fail(gate.error);
  await db();
  const media = await Media.findOne({ _id: oid(id), deletedAt: null });
  if (!media) return fail("File not found.");
  const own = String(media.uploadedBy || "") === gate.user.id;
  if (!can(gate.user.role, "media.delete") && !(can(gate.user.role, "media.delete.own") && own)) {
    return fail("You cannot delete this file.");
  }
  media.deletedAt = new Date();
  await media.save();
  const stillUsed = await Article.exists({
    deletedAt: null,
    $or: [{ "featuredImage.url": media.url }, { "gallery.url": media.url }, { videoUrl: media.url }, { content: new RegExp(escapeRegex(String(media.url || ""))) }],
  });
  if (!stillUsed) await deleteStored(String(media.url || ""));
  await writeAudit({ userId: gate.user.id, actor: gate.user.name || "", action: "media.delete", entity: "media", entityId: id });
  return ok(undefined, "File removed.");
}

export async function registerReader(input: unknown) {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the registration form.", issues(parsed.error));
  if (parsed.data.website) return ok(undefined, "Account created. You can sign in.");
  if (!strongPassword(parsed.data.password)) return fail("Use at least 8 characters with a letter and a number.");
  await db();
  const email = parsed.data.email.toLowerCase();
  if (await User.exists({ email, deletedAt: null })) return fail("An account with this email already exists.");
  const user = await User.create({
    name: parsed.data.name,
    email,
    passwordHash: await bcrypt.hash(parsed.data.password, 12),
    role: "user",
    active: true,
    slug: await uniqueUserSlug(makeSlug(parsed.data.name)),
  });
  await writeAudit({ userId: String(user._id), actor: user.name, action: "user.register", entity: "user", entityId: String(user._id) });
  return ok(undefined, "Account created. You can sign in.");
}

export async function subscribeNewsletter(input: unknown) {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) return fail("Enter a valid email address.", issues(parsed.error));
  if (parsed.data.website) return ok(undefined, "You are on the list.");
  await db();
  await Subscriber.updateOne(
    { email: parsed.data.email.toLowerCase() },
    { $set: { active: true, language: parsed.data.language || "hi" } },
    { upsert: true },
  );
  return ok(undefined, "You are on the list.");
}

export async function sendContact(input: unknown) {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return fail("Please check the message.", issues(parsed.error));
  if (parsed.data.website) return ok(undefined, "Message received.");
  await db();
  await ContactMessage.create({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || "",
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: "new",
  });
  return ok(undefined, "Message received. The newsroom can reply to the email you entered.");
}

export async function postComment(input: unknown, user: SessionUser | null) {
  const parsed = commentSchema.safeParse(input);
  if (!parsed.success) return fail("Please check your comment.", issues(parsed.error));
  if (parsed.data.website) return ok(undefined, "Comment sent for review.");
  if (!oid(parsed.data.articleId)) return fail("Story not found.");
  await db();
  const article = await Article.findOne({ _id: parsed.data.articleId, status: "published", deletedAt: null }).select("_id");
  if (!article) return fail("Comments are closed for this story.");
  await Comment.create({
    article: article._id,
    user: user?.id,
    name: user?.name || parsed.data.name,
    email: user?.email || parsed.data.email,
    body: stripHtml(parsed.data.body).slice(0, 1000),
    status: "pending",
  });
  return ok(undefined, "Comment sent for review.");
}

export type { SessionUser };
