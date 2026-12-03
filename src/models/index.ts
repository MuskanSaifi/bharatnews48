import mongoose, { Schema, type Model } from "mongoose";

const roles = ["superadmin", "admin", "editor", "reporter", "seo", "ads", "user"];
const statuses = ["draft", "pending_review", "approved", "published", "scheduled", "rejected", "archived"];

// Newsroom documents are validated before write. Queries read them as loose records.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = any;

function model(name: string, schema: Schema, collection?: string): Model<Doc> {
  return (mongoose.models[name] as Model<Doc>) || mongoose.model(name, schema, collection);
}

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: roles, default: "user", index: true },
    active: { type: Boolean, default: true, index: true },
    phone: { type: String, default: "" },
    bio: { type: String, default: "" },
    photo: { type: String, default: "" },
    designation: { type: String, default: "" },
    state: { type: String, default: "" },
    city: { type: String, default: "" },
    slug: { type: String, unique: true, sparse: true },
    lastLoginAt: Date,
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    nameHi: { type: String, default: "" },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    parent: { type: Schema.Types.ObjectId, ref: "Category", default: null, index: true },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    order: { type: Number, default: 0 },
    showInMenu: { type: Boolean, default: true },
    showOnHomepage: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const imageField = {
  url: String,
  alt: { type: String, default: "" },
  width: Number,
  height: Number,
  caption: { type: String, default: "" },
};

const ArticleSchema = new Schema(
  {
    headline: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    previousSlugs: { type: [String], default: [], index: true },
    excerpt: { type: String, default: "" },
    content: { type: String, default: "" },
    contentText: { type: String, default: "" },
    featuredImage: { type: imageField, default: null },
    gallery: { type: [imageField], default: [] },
    videoUrl: { type: String, default: "" },
    category: { type: Schema.Types.ObjectId, ref: "Category", index: true },
    subcategory: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    state: { type: String, default: "", index: true },
    city: { type: String, default: "", index: true },
    author: { type: Schema.Types.ObjectId, ref: "User", index: true },
    editor: { type: Schema.Types.ObjectId, ref: "User", default: null },
    tags: { type: [String], default: [], index: true },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    focusKeyword: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    language: { type: String, enum: ["hi", "en"], default: "hi", index: true },
    publishedAt: { type: Date, default: null, index: true },
    scheduledAt: { type: Date, default: null },
    status: { type: String, enum: statuses, default: "draft", index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isBreaking: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false },
    isEditorsPick: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    readingTime: { type: Number, default: 1 },
    editorNote: { type: String, default: "" },
    rejectionReason: { type: String, default: "" },
    publicCorrection: { type: String, default: "" },
    correctionRequested: { type: Boolean, default: false },
    isSample: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true },
);

ArticleSchema.index({ status: 1, publishedAt: -1, deletedAt: 1 });
ArticleSchema.index({ category: 1, status: 1, publishedAt: -1 });
ArticleSchema.index(
  { headline: "text", excerpt: "text", contentText: "text", tags: "text" },
  { weights: { headline: 10, excerpt: 5, tags: 3, contentText: 1 }, default_language: "none", language_override: "textLanguage", name: "ArticleText" },
);

const MediaSchema = new Schema(
  {
    url: { type: String, required: true },
    filename: { type: String, required: true },
    mime: { type: String, default: "" },
    size: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    alt: { type: String, default: "" },
    type: { type: String, enum: ["image", "video"], default: "image" },
    showInGallery: { type: Boolean, default: false },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const AdSchema = new Schema(
  {
    name: { type: String, required: true },
    placement: { type: String, required: true, index: true },
    imageUrl: { type: String, required: true },
    linkUrl: { type: String, required: true },
    alt: { type: String, default: "" },
    startsAt: Date,
    endsAt: Date,
    active: { type: Boolean, default: true, index: true },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const CommentSchema = new Schema(
  {
    article: { type: Schema.Types.ObjectId, ref: "Article", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", default: null },
    name: { type: String, required: true },
    email: { type: String, required: true },
    body: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected", "spam"], default: "pending", index: true },
  },
  { timestamps: true },
);

const PageSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    content: { type: String, default: "" },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    showInFooter: { type: Boolean, default: true },
    footerGroup: { type: String, default: "company" },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const LiveSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    streamUrl: { type: String, default: "" },
    active: { type: Boolean, default: false },
    isLive: { type: Boolean, default: false },
    thumbnail: { type: String, default: "" },
  },
  { timestamps: true },
);

const PodcastSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    youtubeUrl: { type: String, required: true },
    published: { type: Boolean, default: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const SubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    language: { type: String, default: "hi" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const SettingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: "site" },
    siteName: String,
    tagline: String,
    logoUrl: String,
    faviconUrl: String,
    languageDefault: { type: String, default: "hi" },
    contactEmail: String,
    contactPhone: String,
    address: String,
    grievanceOfficer: String,
    editorName: String,
    ownerName: String,
    socials: {
      facebook: String,
      twitter: String,
      instagram: String,
      youtube: String,
      whatsapp: String,
    },
    seo: {
      title: String,
      description: String,
      keywords: String,
      ogImage: String,
      googleVerification: String,
      bingVerification: String,
    },
    gaMeasurementId: String,
    footerAbout: String,
    homepageSections: [{ key: String, visible: Boolean, order: Number }],
  },
  { timestamps: true },
);

const BreakingSchema = new Schema(
  {
    headline: { type: String, required: true },
    href: { type: String, default: "" },
    priority: { type: Number, default: 0, index: true },
    startsAt: Date,
    endsAt: Date,
    active: { type: Boolean, default: true },
    language: { type: String, enum: ["hi", "en", "both"], default: "both" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const AuditSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User" },
    actor: { type: String, default: "" },
    action: { type: String, required: true },
    entity: { type: String, default: "" },
    entityId: { type: String, default: "" },
    meta: { type: Schema.Types.Mixed, default: {} },
    ip: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const AnalyticsSchema = new Schema(
  {
    day: { type: String, unique: true },
    views: { type: Number, default: 0 },
    visitors: { type: Number, default: 0 },
    sources: { type: Map, of: Number, default: {} },
    categories: { type: Map, of: Number, default: {} },
  },
  { timestamps: false },
);

const VisitorSchema = new Schema({
  hash: { type: String, required: true },
  day: { type: String, required: true },
});
VisitorSchema.index({ hash: 1, day: 1 }, { unique: true });

const MessageSchema = new Schema(
  {
    name: String,
    email: String,
    phone: { type: String, default: "" },
    subject: String,
    message: String,
    status: { type: String, enum: ["new", "read", "archived"], default: "new", index: true },
  },
  { timestamps: true },
);

const LocationSchema = new Schema({
  type: { type: String, enum: ["state", "city"], required: true },
  name: { type: String, required: true },
  slug: { type: String, required: true },
  state: { type: String, default: "" },
});
LocationSchema.index({ type: 1, slug: 1 }, { unique: true });

export const User = model("User", UserSchema);
export const Category = model("Category", CategorySchema);
export const Article = model("Article", ArticleSchema);
export const Media = model("Media", MediaSchema);
export const Advertisement = model("Advertisement", AdSchema);
export const Comment = model("Comment", CommentSchema);
export const CmsPage = model("CmsPage", PageSchema, "pages");
export const LiveStream = model("LiveStream", LiveSchema);
export const Podcast = model("Podcast", PodcastSchema);
export const Subscriber = model("Subscriber", SubscriberSchema);
export const SiteSettings = model("SiteSettings", SettingsSchema);
export const BreakingItem = model("BreakingItem", BreakingSchema);
export const AuditLog = model("AuditLog", AuditSchema);
export const AnalyticsDaily = model("AnalyticsDaily", AnalyticsSchema);
export const VisitorHit = model("VisitorHit", VisitorSchema);
export const ContactMessage = model("ContactMessage", MessageSchema);
export const Location = model("Location", LocationSchema);
