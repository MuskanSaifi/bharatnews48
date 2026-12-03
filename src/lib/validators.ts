import { z } from "zod/v3";
import { ARTICLE_STATUSES } from "@/lib/constants";

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const imageSchema = z.object({
  url: z.string().trim().min(1).max(500),
  alt: z.string().trim().max(300).optional().or(z.literal("")),
  width: z.number().optional(),
  height: z.number().optional(),
  caption: z.string().trim().max(300).optional().or(z.literal("")),
});

export const articleSchema = z.object({
  id: optional(40),
  headline: text(220).min(5, "Headline should be at least 5 characters."),
  excerpt: optional(500),
  content: z.string().max(300000).optional().or(z.literal("")),
  slug: optional(160),
  featuredImage: imageSchema.nullable().optional(),
  gallery: z.array(imageSchema).max(20).optional(),
  videoUrl: optional(500),
  categoryId: optional(40),
  subcategoryId: optional(40),
  state: optional(80),
  city: optional(80),
  authorId: optional(40),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  seoTitle: optional(70),
  seoDescription: optional(200),
  focusKeyword: optional(80),
  canonicalUrl: optional(300),
  language: z.enum(["hi", "en"]),
  scheduledAt: optional(40),
  isFeatured: z.boolean().optional(),
  isBreaking: z.boolean().optional(),
  isTrending: z.boolean().optional(),
  isEditorsPick: z.boolean().optional(),
  editorNote: optional(1000),
  rejectionReason: optional(1000),
  publicCorrection: optional(1000),
  intent: z.enum(["save", "submit", "approve", "reject", "correction", "publish", "schedule", "archive"]),
});

export const categorySchema = z.object({
  id: optional(40),
  name: text(80).min(2),
  nameHi: optional(80),
  slug: optional(120),
  description: optional(400),
  image: optional(500),
  parentId: optional(40),
  seoTitle: optional(70),
  seoDescription: optional(200),
  order: z.coerce.number().int().min(0).max(999).optional(),
  showInMenu: z.boolean().optional(),
  showOnHomepage: z.boolean().optional(),
});

export const userSchema = z.object({
  id: optional(40),
  name: text(80).min(2),
  email: z.string().trim().email().max(120),
  password: z.string().max(80).optional().or(z.literal("")),
  role: z.enum(["superadmin", "admin", "editor", "reporter", "seo", "ads", "user"]),
  active: z.boolean().optional(),
  phone: optional(20),
  bio: optional(1000),
  photo: optional(500),
  designation: optional(80),
  state: optional(80),
  city: optional(80),
  slug: optional(120),
});

export const breakingSchema = z.object({
  id: optional(40),
  headline: text(180).min(5),
  href: optional(300),
  priority: z.coerce.number().int().min(0).max(100).optional(),
  startsAt: optional(40),
  endsAt: optional(40),
  active: z.boolean().optional(),
  language: z.enum(["hi", "en", "both"]),
});

export const liveSchema = z.object({
  id: optional(40),
  title: text(140).min(2),
  description: optional(500),
  streamUrl: optional(500),
  active: z.boolean().optional(),
  isLive: z.boolean().optional(),
  thumbnail: optional(500),
});

export const podcastSchema = z.object({
  id: optional(40),
  title: text(140).min(2),
  description: optional(500),
  youtubeUrl: text(500).min(8),
  published: z.boolean().optional(),
});

export const adSchema = z.object({
  id: optional(40),
  name: text(80).min(2),
  placement: z.enum([
    "homepage_top",
    "homepage_mid",
    "homepage_sidebar",
    "article_top",
    "article_mid",
    "article_bottom",
  ]),
  imageUrl: z.string().trim().min(1).max(500),
  linkUrl: z.string().trim().min(1).max(500),
  alt: optional(180),
  startsAt: optional(40),
  endsAt: optional(40),
  active: z.boolean().optional(),
});

export const pageSchema = z.object({
  id: optional(40),
  title: text(140).min(2),
  slug: optional(140),
  content: z.string().max(200000),
  seoTitle: optional(70),
  seoDescription: optional(200),
  showInFooter: z.boolean().optional(),
  footerGroup: optional(40),
  status: z.enum(["draft", "published"]),
});

export const settingsSchema = z.object({
  siteName: text(80).min(2),
  tagline: optional(120),
  logoUrl: optional(500),
  faviconUrl: optional(500),
  languageDefault: z.enum(["hi", "en"]),
  contactEmail: z.string().trim().email().max(120).optional().or(z.literal("")),
  contactPhone: optional(30),
  address: optional(300),
  grievanceOfficer: optional(80),
  editorName: optional(80),
  ownerName: optional(120),
  socials: z.object({
    facebook: optional(300),
    twitter: optional(300),
    instagram: optional(300),
    youtube: optional(300),
    whatsapp: optional(300),
  }),
  seo: z.object({
    title: optional(70),
    description: optional(200),
    keywords: optional(200),
    ogImage: optional(500),
    googleVerification: optional(120),
    bingVerification: optional(120),
  }),
  gaMeasurementId: optional(30),
  footerAbout: optional(600),
  homepageSections: z
    .array(z.object({ key: z.string(), label: z.string(), visible: z.boolean(), order: z.number() }))
    .optional(),
});

export const commentSchema = z.object({
  articleId: z.string().trim().min(1),
  name: text(80).min(2),
  email: z.string().trim().email().max(120),
  body: text(1000).min(4),
  website: z.string().max(200).optional().or(z.literal("")),
});

export const contactSchema = z.object({
  name: text(80).min(2),
  email: z.string().trim().email().max(120),
  phone: optional(20),
  subject: text(120).min(2),
  message: text(2000).min(10),
  website: z.string().max(200).optional().or(z.literal("")),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(120),
  language: z.enum(["hi", "en"]).optional(),
  website: z.string().max(200).optional().or(z.literal("")),
});

export const registerSchema = z.object({
  name: text(80).min(2),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(80),
  website: z.string().max(200).optional().or(z.literal("")),
});

export { ARTICLE_STATUSES };
