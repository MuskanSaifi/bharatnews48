import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { readMemo, writeMemo } from "@/lib/cache";
import { defaultSettings, mergeSections, PAGE_SIZE } from "@/lib/constants";
import { escapeRegex } from "@/lib/utils";
import type {
  AdDTO,
  AdminArticle,
  ArticleCard,
  ArticleFull,
  AuditDTO,
  BreakingDTO,
  CategoryDTO,
  CommentDTO,
  Language,
  LiveDTO,
  MediaDTO,
  MessageDTO,
  PageDTO,
  PodcastDTO,
  SettingsDTO,
  UserDTO,
} from "@/lib/types";
import {
  Advertisement,
  AnalyticsDaily,
  Article,
  AuditLog,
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
  User,
} from "@/models";

type Loose = Record<string, unknown> & { _id?: unknown; toObject?: () => Loose };

function sid(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value && "_id" in value) return String((value as { _id: unknown })._id);
  return String(value);
}

function iso(value: unknown) {
  if (!value) return null;
  const date = new Date(value as string);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function imageOf(value: unknown) {
  const image = value as { url?: string; alt?: string; width?: number; height?: number; caption?: string } | null;
  if (!image?.url) return null;
  return {
    url: image.url,
    alt: image.alt || "",
    width: image.width,
    height: image.height,
    caption: image.caption || "",
  };
}

function categoryOf(value: unknown) {
  const category = value as { name?: string; nameHi?: string; slug?: string } | null;
  if (!category?.slug) return null;
  return { name: category.name || "", nameHi: category.nameHi || "", slug: category.slug };
}

function authorOf(value: unknown) {
  const author = value as { name?: string; slug?: string; photo?: string; bio?: string; designation?: string } | null;
  if (!author?.name) return null;
  return {
    name: author.name,
    slug: author.slug || "",
    photo: author.photo || "",
    bio: author.bio || "",
    designation: author.designation || "",
  };
}

const cardPopulate = [
  { path: "category", select: "name nameHi slug" },
  { path: "author", select: "name slug photo bio designation" },
];

export function toCard(doc: Loose): ArticleCard {
  return {
    id: sid(doc),
    headline: String(doc.headline || ""),
    slug: String(doc.slug || ""),
    excerpt: String(doc.excerpt || ""),
    language: doc.language === "en" ? "en" : "hi",
    featuredImage: imageOf(doc.featuredImage),
    category: categoryOf(doc.category),
    author: authorOf(doc.author),
    publishedAt: iso(doc.publishedAt),
    readingTime: Number(doc.readingTime || 1),
    isBreaking: Boolean(doc.isBreaking),
    views: Number(doc.views || 0),
    city: String(doc.city || ""),
    state: String(doc.state || ""),
    videoUrl: String(doc.videoUrl || ""),
  };
}

export function toFull(doc: Loose): ArticleFull {
  const gallery = Array.isArray(doc.gallery) ? doc.gallery.map(imageOf).filter((item) => item !== null) : [];
  return {
    ...toCard(doc),
    content: String(doc.content || ""),
    gallery,
    tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
    seoTitle: String(doc.seoTitle || ""),
    seoDescription: String(doc.seoDescription || ""),
    focusKeyword: String(doc.focusKeyword || ""),
    canonicalUrl: String(doc.canonicalUrl || ""),
    updatedAt: iso(doc.updatedAt),
    status: (doc.status as ArticleFull["status"]) || "draft",
    publicCorrection: String(doc.publicCorrection || ""),
    subcategory: categoryOf(doc.subcategory),
  };
}

export function toAdmin(doc: Loose): AdminArticle {
  const gallery = Array.isArray(doc.gallery) ? doc.gallery.map(imageOf).filter((item) => item !== null) : [];
  return {
    id: sid(doc),
    headline: String(doc.headline || ""),
    slug: String(doc.slug || ""),
    excerpt: String(doc.excerpt || ""),
    content: String(doc.content || ""),
    language: doc.language === "en" ? "en" : "hi",
    featuredImage: imageOf(doc.featuredImage),
    gallery,
    videoUrl: String(doc.videoUrl || ""),
    categoryId: sid(doc.category),
    subcategoryId: sid(doc.subcategory),
    state: String(doc.state || ""),
    city: String(doc.city || ""),
    authorId: sid(doc.author),
    authorName: authorOf(doc.author)?.name || "",
    tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
    seoTitle: String(doc.seoTitle || ""),
    seoDescription: String(doc.seoDescription || ""),
    focusKeyword: String(doc.focusKeyword || ""),
    canonicalUrl: String(doc.canonicalUrl || ""),
    status: (doc.status as AdminArticle["status"]) || "draft",
    scheduledAt: doc.scheduledAt ? new Date(doc.scheduledAt as string).toISOString() : "",
    publishedAt: iso(doc.publishedAt),
    isFeatured: Boolean(doc.isFeatured),
    isBreaking: Boolean(doc.isBreaking),
    isTrending: Boolean(doc.isTrending),
    isEditorsPick: Boolean(doc.isEditorsPick),
    editorNote: String(doc.editorNote || ""),
    rejectionReason: String(doc.rejectionReason || ""),
    publicCorrection: String(doc.publicCorrection || ""),
    views: Number(doc.views || 0),
    isSample: Boolean(doc.isSample),
    createdAt: iso(doc.createdAt),
    updatedAt: iso(doc.updatedAt),
  };
}

function toSettings(doc: Loose): SettingsDTO {
  const base = defaultSettings();
  const socials = (doc.socials || {}) as SettingsDTO["socials"];
  const seo = (doc.seo || {}) as SettingsDTO["seo"];
  return {
    ...base,
    siteName: String(doc.siteName || base.siteName),
    tagline: String(doc.tagline || base.tagline),
    logoUrl: String(doc.logoUrl || ""),
    faviconUrl: String(doc.faviconUrl || ""),
    languageDefault: doc.languageDefault === "en" ? "en" : "hi",
    contactEmail: String(doc.contactEmail || ""),
    contactPhone: String(doc.contactPhone || ""),
    address: String(doc.address || ""),
    grievanceOfficer: String(doc.grievanceOfficer || ""),
    editorName: String(doc.editorName || ""),
    ownerName: String(doc.ownerName || ""),
    socials: {
      facebook: socials.facebook || "",
      twitter: socials.twitter || "",
      instagram: socials.instagram || "",
      youtube: socials.youtube || "",
      whatsapp: socials.whatsapp || "",
    },
    seo: {
      title: seo.title || base.seo.title,
      description: seo.description || base.seo.description,
      keywords: seo.keywords || "",
      ogImage: seo.ogImage || "",
      googleVerification: seo.googleVerification || "",
      bingVerification: seo.bingVerification || "",
    },
    gaMeasurementId: String(doc.gaMeasurementId || ""),
    footerAbout: String(doc.footerAbout || base.footerAbout),
    homepageSections: mergeSections(doc.homepageSections as SettingsDTO["homepageSections"]),
  };
}

export async function getSettings() {
  const cached = readMemo<SettingsDTO>("settings", 15000);
  if (cached) return cached;
  try {
    await db();
    let doc = await SiteSettings.findOne({ key: "site" }).lean();
    if (!doc) {
      doc = (await SiteSettings.create({ key: "site", ...defaultSettings() })).toObject();
    }
    const settings = toSettings(doc as Loose);
    writeMemo("settings", settings);
    return settings;
  } catch (error) {
    console.error(error);
    return defaultSettings();
  }
}

export async function getLang(): Promise<Language> {
  const jar = await cookies();
  const value = jar.get("bn_lang")?.value;
  if (value === "hi" || value === "en") return value;
  const settings = await getSettings();
  return settings.languageDefault;
}

let promotedAt = 0;
export async function promoteDueArticles() {
  if (Date.now() - promotedAt < 30000) return;
  promotedAt = Date.now();
  await db();
  const due = await Article.find({ status: "scheduled", scheduledAt: { $lte: new Date() }, deletedAt: null });
  for (const article of due) {
    article.status = "published";
    if (!article.publishedAt) article.publishedAt = article.scheduledAt || new Date();
    await article.save();
  }
}

export function visibleFilter(extra: Record<string, unknown> = {}) {
  return {
    deletedAt: null,
    $or: [{ status: "published" }, { status: "scheduled", scheduledAt: { $lte: new Date() } }],
    ...extra,
  };
}

export async function getMenuCategories(): Promise<CategoryDTO[]> {
  const cached = readMemo<CategoryDTO[]>("menu-categories", 15000);
  if (cached) return cached;
  await db();
  const docs = await Category.find({ deletedAt: null, parent: null, showInMenu: true }).sort({ order: 1, name: 1 }).lean();
  const items = docs.map(toCategory);
  writeMemo("menu-categories", items);
  return items;
}

export async function getCategories() {
  await db();
  const docs = await Category.find({ deletedAt: null }).sort({ order: 1, name: 1 }).lean();
  return docs.map(toCategory);
}

export function toCategory(doc: Loose): CategoryDTO {
  return {
    id: sid(doc),
    name: String(doc.name || ""),
    nameHi: String(doc.nameHi || ""),
    slug: String(doc.slug || ""),
    description: String(doc.description || ""),
    image: String(doc.image || ""),
    parentId: sid(doc.parent),
    seoTitle: String(doc.seoTitle || ""),
    seoDescription: String(doc.seoDescription || ""),
    order: Number(doc.order || 0),
    showInMenu: doc.showInMenu !== false,
    showOnHomepage: Boolean(doc.showOnHomepage),
  };
}

export async function listArticles(options: {
  page?: number;
  limit?: number;
  categorySlug?: string;
  state?: string;
  city?: string;
  authorSlug?: string;
  tag?: string;
  breaking?: boolean;
  video?: boolean;
  q?: string;
  language?: string;
}) {
  await promoteDueArticles();
  await db();
  const page = options.page || 1;
  const limit = options.limit || PAGE_SIZE;
  const filter: Record<string, unknown> = visibleFilter();
  if (options.categorySlug) {
    const category = await Category.findOne({ slug: options.categorySlug, deletedAt: null });
    if (!category) return { items: [] as ArticleCard[], page, pages: 1, total: 0, category: null as CategoryDTO | null };
    const children = await Category.find({ parent: category._id, deletedAt: null }).select("_id");
    filter.category = { $in: [category._id, ...children.map((child) => child._id)] };
  }
  if (options.state) filter.state = options.state;
  if (options.city) filter.city = options.city;
  if (options.breaking) filter.isBreaking = true;
  if (options.video) filter.videoUrl = { $nin: ["", null] };
  if (options.language === "hi" || options.language === "en") filter.language = options.language;
  if (options.tag) filter.tags = new RegExp(`^${escapeRegex(options.tag)}$`, "i");
  if (options.authorSlug) {
    const author = await User.findOne({ slug: options.authorSlug, deletedAt: null });
    if (!author) return { items: [] as ArticleCard[], page, pages: 1, total: 0, category: null, author: null };
    filter.author = author._id;
  }
  let sort: Record<string, 1 | -1 | { $meta: "textScore" }> = { publishedAt: -1 };
  if (options.q) {
    const term = escapeRegex(options.q.trim()).slice(0, 80);
    const rx = new RegExp(term, "i");
    const [categories, authors] = await Promise.all([
      Category.find({ deletedAt: null, $or: [{ name: rx }, { nameHi: rx }, { slug: rx }] }).select("_id"),
      User.find({ deletedAt: null, $or: [{ name: rx }, { slug: rx }] }).select("_id"),
    ]);
    const matches: Record<string, unknown>[] = [
      { headline: rx },
      { excerpt: rx },
      { contentText: rx },
      { tags: rx },
      { city: rx },
      { state: rx },
    ];
    if (categories.length) matches.push({ category: { $in: categories.map((category) => category._id) } });
    if (authors.length) matches.push({ author: { $in: authors.map((author) => author._id) } });
    filter.$or = matches;
  }
  try {
    const [docs, total] = await Promise.all([
      Article.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate(cardPopulate)
        .lean(),
      Article.countDocuments(filter),
    ]);
    const category = options.categorySlug
      ? toCategory((await Category.findOne({ slug: options.categorySlug, deletedAt: null }).lean()) as Loose)
      : null;
    return {
      items: (docs as Loose[]).map(toCard),
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      total,
      category,
    };
  } catch {
    if (!options.q) throw new Error("Could not load stories.");
    delete filter.$text;
    filter.headline = new RegExp(escapeRegex(options.q), "i");
    const [docs, total] = await Promise.all([
      Article.find(filter).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).populate(cardPopulate).lean(),
      Article.countDocuments(filter),
    ]);
    return {
      items: (docs as Loose[]).map(toCard),
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      total,
      category: null,
    };
  }
}

export async function getPublicArticle(slug: string): Promise<{ article: ArticleFull } | { redirect: string } | null> {
  await promoteDueArticles();
  await db();
  const populate = [...cardPopulate, { path: "subcategory", select: "name nameHi slug" }];
  let doc = await Article.findOne({ ...visibleFilter(), slug }).populate(populate);
  if (doc) return { article: toFull(doc.toObject()) };
  doc = await Article.findOne({ ...visibleFilter(), previousSlugs: slug }).populate(populate);
  if (doc) return { redirect: `/news/${doc.slug}` };
  return null;
}

export async function getPreviewArticle(id: string) {
  await db();
  const doc = await Article.findOne({ _id: id, deletedAt: null }).populate([
    ...cardPopulate,
    { path: "subcategory", select: "name nameHi slug" },
  ]);
  return doc ? toFull(doc.toObject()) : null;
}

export async function relatedArticles(article: ArticleFull) {
  await db();
  const category = article.category
    ? await Category.findOne({ slug: article.category.slug }).select("_id")
    : null;
  const docs = await Article.find({
    ...visibleFilter(),
    slug: { $ne: article.slug },
    ...(category ? { category: category._id } : {}),
  })
    .sort({ publishedAt: -1 })
    .limit(4)
    .populate(cardPopulate)
    .lean();
  return (docs as Loose[]).map(toCard);
}

export async function getHomeData() {
  await promoteDueArticles();
  await db();
  const base = visibleFilter();
  const [featuredDocs, latestDocs, trendingDocs, viewedDocs, editorDocs, categories, breaking, live] = await Promise.all([
    Article.find({ ...base, isFeatured: true }).sort({ publishedAt: -1 }).limit(5).populate(cardPopulate).lean(),
    Article.find(base).sort({ publishedAt: -1 }).limit(80).populate(cardPopulate).lean(),
    Article.find({ ...base, isTrending: true }).sort({ publishedAt: -1 }).limit(5).populate(cardPopulate).lean(),
    Article.find(base).sort({ views: -1, publishedAt: -1 }).limit(12).populate(cardPopulate).lean(),
    Article.find({ ...base, isEditorsPick: true }).sort({ publishedAt: -1 }).limit(4).populate(cardPopulate).lean(),
    Category.find({ deletedAt: null, parent: null, showOnHomepage: true }).sort({ order: 1 }).lean(),
    getBreakingTicker(),
    LiveStream.findOne({ active: true }).sort({ updatedAt: -1 }).lean(),
  ]);
  const latest = (latestDocs as Loose[]).map(toCard);
  const featured = ((featuredDocs as Loose[]).map(toCard).length ? (featuredDocs as Loose[]) : (latestDocs as Loose[]).slice(0, 5)).map(toCard);
  const heroIds = new Set(featured.map((item) => item.id));
  const viewed = (viewedDocs as Loose[]).map(toCard);
  const groups = new Map<string, ArticleCard[]>();
  for (const item of latest) {
    const key = item.category?.slug || "";
    if (!key) continue;
    const list = groups.get(key) || [];
    if (list.length < 7) list.push(item);
    groups.set(key, list);
  }
  const stateMap = new Map<string, ArticleCard[]>();
  const cityMap = new Map<string, ArticleCard[]>();
  for (const item of latest) {
    if (item.state) {
      const list = stateMap.get(item.state) || [];
      if (list.length < 3) list.push(item);
      stateMap.set(item.state, list);
    }
    if (item.city) {
      const list = cityMap.get(item.city) || [];
      if (list.length < 3) list.push(item);
      cityMap.set(item.city, list);
    }
  }
  return {
    featured,
    latest: latest.filter((item) => !heroIds.has(item.id)).slice(0, 16),
    trending: (trendingDocs as Loose[]).map(toCard),
    mostRead: viewed.slice(0, 5),
    popular: viewed.slice(5, 9),
    editors: (editorDocs as Loose[]).map(toCard),
    categoryBlocks: (categories as Loose[]).map(toCategory).map((category) => ({
      category,
      articles: groups.get(category.slug) || [],
    })).filter((block) => block.articles.length > 0),
    states: [...stateMap.entries()].slice(0, 4).map(([name, articles]) => ({ name, articles })),
    cities: [...cityMap.entries()].slice(0, 4).map(([name, articles]) => ({ name, articles })),
    videos: latest.filter((item) => item.videoUrl).slice(0, 4),
    breaking,
    live: live ? toLive(live as Loose) : null,
  };
}

function activeWindow() {
  const now = new Date();
  return [
    { $or: [{ startsAt: null }, { startsAt: { $exists: false } }, { startsAt: { $lte: now } }] },
    { $or: [{ endsAt: null }, { endsAt: { $exists: false } }, { endsAt: { $gte: now } }] },
  ];
}

export async function getBreakingTicker(): Promise<BreakingDTO[]> {
  await db();
  const docs = await BreakingItem.find({ active: true, deletedAt: null, $and: activeWindow() })
    .sort({ priority: -1, createdAt: -1 })
    .limit(12)
    .lean();
  return (docs as Loose[]).map((doc) => ({
    id: sid(doc),
    headline: String(doc.headline || ""),
    href: String(doc.href || ""),
    priority: Number(doc.priority || 0),
    startsAt: iso(doc.startsAt) || "",
    endsAt: iso(doc.endsAt) || "",
    active: Boolean(doc.active),
    language: (doc.language as BreakingDTO["language"]) || "both",
  }));
}

export async function getActiveAd(placement: string): Promise<AdDTO | null> {
  await db();
  const doc = await Advertisement.findOne({ placement, active: true, deletedAt: null, $and: activeWindow() }).sort({ updatedAt: -1 }).lean();
  return doc ? toAd(doc as Loose) : null;
}

export function toAd(doc: Loose): AdDTO {
  return {
    id: sid(doc),
    name: String(doc.name || ""),
    placement: String(doc.placement || ""),
    imageUrl: String(doc.imageUrl || ""),
    linkUrl: String(doc.linkUrl || ""),
    alt: String(doc.alt || ""),
    startsAt: iso(doc.startsAt) || "",
    endsAt: iso(doc.endsAt) || "",
    active: Boolean(doc.active),
    impressions: Number(doc.impressions || 0),
    clicks: Number(doc.clicks || 0),
  };
}

export function toLive(doc: Loose): LiveDTO {
  return {
    id: sid(doc),
    title: String(doc.title || ""),
    description: String(doc.description || ""),
    streamUrl: String(doc.streamUrl || ""),
    active: Boolean(doc.active),
    isLive: Boolean(doc.isLive),
    thumbnail: String(doc.thumbnail || ""),
  };
}

export async function getLiveStream() {
  await db();
  const doc = await LiveStream.findOne({ active: true }).sort({ updatedAt: -1 }).lean();
  return doc ? toLive(doc as Loose) : null;
}

export async function suggestArticles(q: string) {
  await db();
  const query = q.trim().slice(0, 80);
  if (query.length < 2) return [];
  const rx = new RegExp(escapeRegex(query), "i");
  const docs = await Article.find({
    ...visibleFilter(),
    $or: [{ headline: rx }, { city: rx }, { state: rx }, { tags: rx }, { excerpt: rx }],
  })
    .select("headline slug")
    .sort({ publishedAt: -1 })
    .limit(6)
    .lean();
  return (docs as Loose[]).map((doc) => ({ headline: String(doc.headline), slug: String(doc.slug) }));
}

export async function getPublishedPage(slug: string) {
  await db();
  const doc = await CmsPage.findOne({ slug, status: "published", deletedAt: null }).lean();
  return doc ? toPage(doc as Loose) : null;
}

export function toPage(doc: Loose): PageDTO {
  return {
    id: sid(doc),
    title: String(doc.title || ""),
    slug: String(doc.slug || ""),
    content: String(doc.content || ""),
    seoTitle: String(doc.seoTitle || ""),
    seoDescription: String(doc.seoDescription || ""),
    showInFooter: doc.showInFooter !== false,
    footerGroup: String(doc.footerGroup || "company"),
    status: doc.status === "draft" ? "draft" : "published",
  };
}

export async function getFooterPages() {
  await db();
  const docs = await CmsPage.find({ status: "published", deletedAt: null, showInFooter: true }).sort({ title: 1 }).lean();
  return (docs as Loose[]).map(toPage);
}

export async function getAuthorProfile(slug: string) {
  await db();
  const user = await User.findOne({ slug, deletedAt: null, role: { $in: ["reporter", "editor", "admin", "superadmin"] } }).lean();
  if (!user) return null;
  return toUser(user as Loose);
}

export function toUser(doc: Loose): UserDTO {
  return {
    id: sid(doc),
    name: String(doc.name || ""),
    email: String(doc.email || ""),
    role: (doc.role as UserDTO["role"]) || "user",
    active: doc.active !== false,
    phone: String(doc.phone || ""),
    bio: String(doc.bio || ""),
    photo: String(doc.photo || ""),
    designation: String(doc.designation || ""),
    state: String(doc.state || ""),
    city: String(doc.city || ""),
    slug: String(doc.slug || ""),
  };
}

export async function getLocation(type: "state" | "city", slug: string) {
  await db();
  return Location.findOne({ type, slug }).lean();
}

export async function listLocations(type: "state" | "city") {
  await db();
  const docs = await Location.find({ type }).sort({ name: 1 }).lean();
  return (docs as Loose[]).map((doc) => ({
    name: String(doc.name || ""),
    slug: String(doc.slug || ""),
    state: String(doc.state || ""),
  }));
}

export async function approvedComments(articleId: string) {
  await db();
  const docs = await Comment.find({ article: articleId, status: "approved" }).sort({ createdAt: -1 }).limit(50).lean();
  return (docs as Loose[]).map((doc) => ({
    id: sid(doc),
    name: String(doc.name || ""),
    body: String(doc.body || ""),
    createdAt: iso(doc.createdAt) || "",
  }));
}

export async function galleryImages(page: number) {
  await db();
  const limit = 24;
  const filter = {
    ...visibleFilter(),
    $or: [{ "gallery.0": { $exists: true } }, { "featuredImage.url": { $exists: true, $ne: "" } }],
  };
  const docs = await Article.find(filter).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).select("headline slug featuredImage gallery").lean();
  const media = await Media.find({ showInGallery: true, deletedAt: null, type: "image" }).sort({ createdAt: -1 }).limit(24).lean();
  const photos: { url: string; alt: string; href: string }[] = [];
  for (const doc of docs as Loose[]) {
    const featured = imageOf(doc.featuredImage);
    if (featured) photos.push({ url: featured.url, alt: featured.alt || String(doc.headline), href: `/news/${doc.slug}` });
    const gallery = Array.isArray(doc.gallery) ? doc.gallery : [];
    for (const item of gallery) {
      const image = imageOf(item);
      if (image) photos.push({ url: image.url, alt: image.alt || String(doc.headline), href: `/news/${doc.slug}` });
    }
  }
  for (const item of media as Loose[]) {
    photos.push({ url: String(item.url || ""), alt: String(item.alt || ""), href: "/gallery" });
  }
  return photos.filter((photo) => photo.url);
}

export async function dashboardStats() {
  await db();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const [articles, published, drafts, pending, reporters, users, viewAgg, todayRow, most, activity, trend] = await Promise.all([
    Article.countDocuments({ deletedAt: null }),
    Article.countDocuments({ deletedAt: null, status: "published" }),
    Article.countDocuments({ deletedAt: null, status: "draft" }),
    Article.countDocuments({ deletedAt: null, status: "pending_review" }),
    User.countDocuments({ deletedAt: null, role: "reporter" }),
    User.countDocuments({ deletedAt: null }),
    Article.aggregate([{ $match: { deletedAt: null } }, { $group: { _id: null, views: { $sum: "$views" } } }]),
    AnalyticsDaily.findOne({ day: today }).lean(),
    Article.find({ deletedAt: null, status: "published" }).sort({ views: -1 }).limit(5).select("headline slug views").lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    AnalyticsDaily.find().sort({ day: -1 }).limit(14).lean(),
  ]);
  return {
    articles,
    published,
    drafts,
    pending,
    reporters,
    users,
    views: Number(viewAgg[0]?.views || 0),
    todayVisitors: Number((todayRow as Loose | null)?.visitors || 0),
    most: (most as Loose[]).map((doc) => ({ headline: String(doc.headline), slug: String(doc.slug), views: Number(doc.views || 0) })),
    activity: (activity as Loose[]).map(toAudit),
    trend: (trend as Loose[]).map((doc) => ({ day: String(doc.day), views: Number(doc.views || 0), visitors: Number(doc.visitors || 0) })).reverse(),
  };
}

export function toAudit(doc: Loose): AuditDTO {
  return {
    id: sid(doc),
    actor: String(doc.actor || "System"),
    action: String(doc.action || ""),
    entity: String(doc.entity || ""),
    entityId: String(doc.entityId || ""),
    createdAt: iso(doc.createdAt) || "",
  };
}

export async function adminArticles(options: {
  page?: number;
  q?: string;
  status?: string;
  category?: string;
  authorId?: string;
  trash?: boolean;
  sort?: string;
}) {
  await db();
  const page = options.page || 1;
  const filter: Record<string, unknown> = options.trash ? { deletedAt: { $ne: null } } : { deletedAt: null };
  if (options.status) filter.status = options.status;
  if (options.category) filter.category = options.category;
  if (options.authorId) filter.author = options.authorId;
  if (options.q) filter.headline = new RegExp(escapeRegex(options.q), "i");
  const sort: Record<string, 1 | -1> =
    options.sort === "oldest"
      ? { createdAt: 1 }
      : options.sort === "updated"
        ? { updatedAt: -1 }
        : options.sort === "published"
          ? { publishedAt: -1, createdAt: -1 }
          : { createdAt: -1 };
  const limit = 20;
  const [docs, total] = await Promise.all([
    Article.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate(cardPopulate).lean(),
    Article.countDocuments(filter),
  ]);
  return { items: (docs as Loose[]).map(toAdmin), page, pages: Math.max(1, Math.ceil(total / limit)), total };
}

export async function adminArticle(id: string) {
  await db();
  const doc = await Article.findOne({ _id: id }).populate(cardPopulate);
  return doc ? toAdmin(doc.toObject()) : null;
}

export async function listUsers(role?: string) {
  await db();
  const filter: Record<string, unknown> = { deletedAt: null };
  if (role) filter.role = role;
  const docs = await User.find(filter).sort({ name: 1 }).lean();
  const counts = await Article.aggregate([
    { $match: { deletedAt: null } },
    { $group: { _id: "$author", count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((row) => [String(row._id), Number(row.count)]));
  return (docs as Loose[]).map((doc) => ({ ...toUser(doc), articleCount: map.get(sid(doc)) || 0 }));
}

export async function listMedia(type?: string) {
  await db();
  const filter: Record<string, unknown> = { deletedAt: null };
  if (type === "image" || type === "video") filter.type = type;
  const docs = await Media.find(filter).sort({ createdAt: -1 }).limit(80).lean();
  return (docs as Loose[]).map(toMedia);
}

export function toMedia(doc: Loose): MediaDTO {
  return {
    id: sid(doc),
    url: String(doc.url || ""),
    filename: String(doc.filename || ""),
    mime: String(doc.mime || ""),
    size: Number(doc.size || 0),
    width: Number(doc.width || 0),
    height: Number(doc.height || 0),
    alt: String(doc.alt || ""),
    type: doc.type === "video" ? "video" : "image",
    showInGallery: Boolean(doc.showInGallery),
    createdAt: iso(doc.createdAt) || "",
  };
}

export async function listBreaking() {
  await db();
  const docs = await BreakingItem.find({ deletedAt: null }).sort({ priority: -1, createdAt: -1 }).lean();
  return (docs as Loose[]).map((doc) => ({
    id: sid(doc),
    headline: String(doc.headline),
    href: String(doc.href || ""),
    priority: Number(doc.priority || 0),
    startsAt: iso(doc.startsAt) || "",
    endsAt: iso(doc.endsAt) || "",
    active: Boolean(doc.active),
    language: (doc.language as BreakingDTO["language"]) || "both",
  }));
}

export async function listLive() {
  await db();
  const docs = await LiveStream.find().sort({ updatedAt: -1 }).lean();
  return (docs as Loose[]).map((doc) => toLive(doc));
}

export async function listPodcasts(publishedOnly = false) {
  await db();
  const filter: Record<string, unknown> = { deletedAt: null };
  if (publishedOnly) filter.published = true;
  const docs = await Podcast.find(filter).sort({ createdAt: -1 }).lean();
  return (docs as Loose[]).map((doc) => ({
    id: sid(doc),
    title: String(doc.title || ""),
    description: String(doc.description || ""),
    youtubeUrl: String(doc.youtubeUrl || ""),
    published: Boolean(doc.published),
    createdAt: iso(doc.createdAt) || "",
  })) satisfies PodcastDTO[];
}

export async function getPodcast(id: string) {
  if (!/^[a-f0-9]{24}$/i.test(id)) return null;
  await db();
  const doc = await Podcast.findOne({ _id: id, deletedAt: null, published: true }).lean();
  if (!doc) return null;
  const row = doc as Loose;
  return {
    id: sid(row),
    title: String(row.title || ""),
    description: String(row.description || ""),
    youtubeUrl: String(row.youtubeUrl || ""),
    published: true,
    createdAt: iso(row.createdAt) || "",
  } satisfies PodcastDTO;
}

export async function listAds() {
  await db();
  const docs = await Advertisement.find({ deletedAt: null }).sort({ placement: 1, name: 1 }).lean();
  return (docs as Loose[]).map((doc) => toAd(doc));
}

export async function listPages() {
  await db();
  const docs = await CmsPage.find({ deletedAt: null }).sort({ title: 1 }).lean();
  return (docs as Loose[]).map(toPage);
}

export async function adminPage(id: string) {
  await db();
  const doc = await CmsPage.findOne({ _id: id, deletedAt: null }).lean();
  return doc ? toPage(doc as Loose) : null;
}

export async function listComments(status?: string) {
  await db();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  const docs = await Comment.find(filter).sort({ createdAt: -1 }).limit(100).populate("article", "headline slug").lean();
  return (docs as Loose[]).map((doc) => {
    const article = doc.article as { headline?: string; slug?: string } | null;
    return {
      id: sid(doc),
      articleId: sid(doc.article),
      articleHeadline: article?.headline || "",
      articleSlug: article?.slug || "",
      name: String(doc.name || ""),
      email: String(doc.email || ""),
      body: String(doc.body || ""),
      status: (doc.status as CommentDTO["status"]) || "pending",
      createdAt: iso(doc.createdAt) || "",
    } satisfies CommentDTO;
  });
}

export async function listMessages(status?: string) {
  await db();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  const docs = await ContactMessage.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return (docs as Loose[]).map((doc) => ({
    id: sid(doc),
    name: String(doc.name || ""),
    email: String(doc.email || ""),
    phone: String(doc.phone || ""),
    subject: String(doc.subject || ""),
    message: String(doc.message || ""),
    status: (doc.status as MessageDTO["status"]) || "new",
    createdAt: iso(doc.createdAt) || "",
  }));
}

export async function listAudit(page = 1) {
  await db();
  const limit = 30;
  const [docs, total] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AuditLog.countDocuments(),
  ]);
  return { items: (docs as Loose[]).map(toAudit), page, pages: Math.max(1, Math.ceil(total / limit)), total };
}

export async function analyticsReport() {
  await db();
  const days = (await AnalyticsDaily.find().sort({ day: -1 }).limit(31).lean()) as Loose[];
  const popular = await Article.find({ deletedAt: null, status: "published" }).sort({ views: -1 }).limit(8).select("headline slug views category").populate("category", "name").lean();
  const categories = new Map<string, number>();
  const sources = new Map<string, number>();
  let views = 0;
  let visitors = 0;
  for (const day of days) {
    views += Number(day.views || 0);
    visitors += Number(day.visitors || 0);
    const sourceMap = day.sources as Map<string, number> | Record<string, number> | undefined;
    const categoryMap = day.categories as Map<string, number> | Record<string, number> | undefined;
    const sourceEntries = sourceMap instanceof Map ? [...sourceMap.entries()] : Object.entries(sourceMap || {});
    const categoryEntries = categoryMap instanceof Map ? [...categoryMap.entries()] : Object.entries(categoryMap || {});
    for (const [key, value] of sourceEntries) sources.set(String(key), (sources.get(String(key)) || 0) + Number(value));
    for (const [key, value] of categoryEntries) categories.set(String(key), (categories.get(String(key)) || 0) + Number(value));
  }
  return {
    days: days.map((day) => ({ day: String(day.day), views: Number(day.views || 0), visitors: Number(day.visitors || 0) })).reverse(),
    views,
    visitors,
    sources: [...sources.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
    categories: [...categories.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
    popular: (popular as Loose[]).map((doc) => ({
      headline: String(doc.headline),
      slug: String(doc.slug),
      views: Number(doc.views || 0),
      category: categoryOf(doc.category)?.name || "",
    })),
  };
}

export async function sitemapArticles() {
  await db();
  return Article.find(visibleFilter()).sort({ publishedAt: -1 }).limit(5000).select("slug headline excerpt updatedAt publishedAt").lean();
}

export async function sitemapContent() {
  await db();
  const [articles, categories, pages, podcasts, authors, states, cities] = await Promise.all([
    Article.find(visibleFilter()).sort({ publishedAt: -1 }).limit(5000).select("slug updatedAt publishedAt tags").lean(),
    Category.find({ deletedAt: null }).select("slug updatedAt").lean(),
    CmsPage.find({ status: "published", deletedAt: null }).select("slug updatedAt").lean(),
    Podcast.find({ deletedAt: null, published: true }).select("updatedAt createdAt").lean(),
    User.find({ deletedAt: null, active: { $ne: false }, slug: { $nin: [null, ""] }, role: { $in: ["reporter", "editor", "admin", "superadmin"] } }).select("slug updatedAt").lean(),
    listLocations("state"),
    listLocations("city"),
  ]);
  return {
    articles: (articles as Loose[]).map((doc) => ({
      slug: String(doc.slug || ""),
      updatedAt: (doc.updatedAt as Date | string | null) || null,
      publishedAt: (doc.publishedAt as Date | string | null) || null,
      tags: Array.isArray(doc.tags) ? doc.tags.map(String).filter(Boolean) : [],
    })),
    categories: (categories as Loose[]).map((doc) => ({ slug: String(doc.slug || ""), updatedAt: (doc.updatedAt as Date | string | null) || null })),
    pages: (pages as Loose[]).map((doc) => ({ slug: String(doc.slug || ""), updatedAt: (doc.updatedAt as Date | string | null) || null })),
    podcasts: (podcasts as Loose[]).map((doc) => ({ id: sid(doc), updatedAt: (doc.updatedAt as Date | string | null) || (doc.createdAt as Date | string | null) || null })),
    authors: (authors as Loose[]).map((doc) => ({ slug: String(doc.slug || ""), updatedAt: (doc.updatedAt as Date | string | null) || null })),
    states,
    cities,
  };
}

export async function newsSitemapArticles() {
  await db();
  const since = new Date(Date.now() - 1000 * 60 * 60 * 48);
  return Article.find({ ...visibleFilter(), publishedAt: { $gte: since } })
    .sort({ publishedAt: -1 })
    .limit(1000)
    .select("slug headline publishedAt language")
    .lean();
}
