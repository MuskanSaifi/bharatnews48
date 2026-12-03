import type { Role } from "@/lib/permissions";

export type Language = "hi" | "en";

export type ArticleStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "published"
  | "scheduled"
  | "rejected"
  | "archived";

export type ImageMeta = {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  caption?: string;
};

export type CategoryRef = { name: string; nameHi: string; slug: string };
export type AuthorRef = {
  name: string;
  slug: string;
  photo?: string;
  bio?: string;
  designation?: string;
};

export type ArticleCard = {
  id: string;
  headline: string;
  slug: string;
  excerpt: string;
  language: Language;
  featuredImage: ImageMeta | null;
  category: CategoryRef | null;
  author: AuthorRef | null;
  publishedAt: string | null;
  readingTime: number;
  isBreaking: boolean;
  views: number;
  city: string;
  state: string;
  videoUrl: string;
};

export type ArticleFull = ArticleCard & {
  content: string;
  gallery: ImageMeta[];
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  updatedAt: string | null;
  status: ArticleStatus;
  publicCorrection: string;
  subcategory: CategoryRef | null;
};

export type AdminArticle = {
  id: string;
  headline: string;
  slug: string;
  excerpt: string;
  content: string;
  language: Language;
  featuredImage: ImageMeta | null;
  gallery: ImageMeta[];
  videoUrl: string;
  categoryId: string;
  subcategoryId: string;
  state: string;
  city: string;
  authorId: string;
  authorName: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  status: ArticleStatus;
  scheduledAt: string;
  publishedAt: string | null;
  isFeatured: boolean;
  isBreaking: boolean;
  isTrending: boolean;
  isEditorsPick: boolean;
  editorNote: string;
  rejectionReason: string;
  publicCorrection: string;
  views: number;
  isSample: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ArticleInput = {
  id?: string;
  headline: string;
  excerpt: string;
  content: string;
  slug: string;
  featuredImage: ImageMeta | null;
  gallery: ImageMeta[];
  videoUrl: string;
  categoryId: string;
  subcategoryId: string;
  state: string;
  city: string;
  authorId: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  language: Language;
  scheduledAt: string;
  isFeatured: boolean;
  isBreaking: boolean;
  isTrending: boolean;
  isEditorsPick: boolean;
  editorNote: string;
  rejectionReason: string;
  publicCorrection: string;
  intent: "save" | "submit" | "approve" | "reject" | "correction" | "publish" | "schedule" | "archive";
};

export type CategoryDTO = {
  id: string;
  name: string;
  nameHi: string;
  slug: string;
  description: string;
  image: string;
  parentId: string;
  seoTitle: string;
  seoDescription: string;
  order: number;
  showInMenu: boolean;
  showOnHomepage: boolean;
};

export type SettingsDTO = {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  languageDefault: Language;
  contactEmail: string;
  contactPhone: string;
  address: string;
  grievanceOfficer: string;
  editorName: string;
  ownerName: string;
  socials: {
    facebook: string;
    twitter: string;
    instagram: string;
    youtube: string;
    whatsapp: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
    ogImage: string;
    googleVerification: string;
    bingVerification: string;
  };
  gaMeasurementId: string;
  footerAbout: string;
  homepageSections: { key: string; label: string; visible: boolean; order: number }[];
};

export type PageDTO = {
  id: string;
  title: string;
  slug: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  showInFooter: boolean;
  footerGroup: string;
  status: "draft" | "published";
};

export type UserDTO = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  phone: string;
  bio: string;
  photo: string;
  designation: string;
  state: string;
  city: string;
  slug: string;
  articleCount?: number;
};

export type MediaDTO = {
  id: string;
  url: string;
  filename: string;
  mime: string;
  size: number;
  width: number;
  height: number;
  alt: string;
  type: "image" | "video";
  showInGallery: boolean;
  createdAt: string;
};

export type BreakingDTO = {
  id: string;
  headline: string;
  href: string;
  priority: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
  language: Language | "both";
};

export type LiveDTO = {
  id: string;
  title: string;
  description: string;
  streamUrl: string;
  active: boolean;
  isLive: boolean;
  thumbnail: string;
};

export type PodcastDTO = {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  published: boolean;
  createdAt: string;
};

export type AdDTO = {
  id: string;
  name: string;
  placement: string;
  imageUrl: string;
  linkUrl: string;
  alt: string;
  startsAt: string;
  endsAt: string;
  active: boolean;
  impressions: number;
  clicks: number;
};

export type CommentDTO = {
  id: string;
  articleId: string;
  articleHeadline: string;
  articleSlug: string;
  name: string;
  email: string;
  body: string;
  status: "pending" | "approved" | "rejected" | "spam";
  createdAt: string;
};

export type MessageDTO = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "new" | "read" | "archived";
  createdAt: string;
};

export type AuditDTO = {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  createdAt: string;
};

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string; issues?: { path: string; message: string }[] };

export type Paged<T> = { items: T[]; page: number; pages: number; total: number };
