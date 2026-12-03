"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { listMediaAction, saveArticleAction } from "@/server/actions";
import { RichEditor } from "@/components/admin/editor";
import type { AdminArticle, ArticleInput, CategoryDTO, ImageMeta, UserDTO } from "@/lib/types";
import type { Role } from "@/lib/permissions";
import { can } from "@/lib/permissions";
import { toLocalInput } from "@/lib/utils";

const empty: ArticleInput = {
  headline: "",
  excerpt: "",
  content: "",
  slug: "",
  featuredImage: null,
  gallery: [],
  videoUrl: "",
  categoryId: "",
  subcategoryId: "",
  state: "",
  city: "",
  authorId: "",
  tags: [],
  seoTitle: "",
  seoDescription: "",
  focusKeyword: "",
  canonicalUrl: "",
  language: "hi",
  scheduledAt: "",
  isFeatured: false,
  isBreaking: false,
  isTrending: false,
  isEditorsPick: false,
  editorNote: "",
  rejectionReason: "",
  publicCorrection: "",
  intent: "save",
};

function fromArticle(article: AdminArticle): ArticleInput {
  return {
    ...empty,
    id: article.id,
    headline: article.headline,
    excerpt: article.excerpt,
    content: article.content,
    slug: article.slug,
    featuredImage: article.featuredImage,
    gallery: article.gallery,
    videoUrl: article.videoUrl,
    categoryId: article.categoryId,
    subcategoryId: article.subcategoryId,
    state: article.state,
    city: article.city,
    authorId: article.authorId,
    tags: article.tags,
    seoTitle: article.seoTitle,
    seoDescription: article.seoDescription,
    focusKeyword: article.focusKeyword,
    canonicalUrl: article.canonicalUrl,
    language: article.language,
    scheduledAt: toLocalInput(article.scheduledAt),
    isFeatured: article.isFeatured,
    isBreaking: article.isBreaking,
    isTrending: article.isTrending,
    isEditorsPick: article.isEditorsPick,
    editorNote: article.editorNote,
    rejectionReason: article.rejectionReason,
    publicCorrection: article.publicCorrection,
  };
}

export function ArticleForm({
  article,
  categories,
  authors,
  role,
  states,
  cities,
}: {
  article: AdminArticle | null;
  categories: CategoryDTO[];
  authors: UserDTO[];
  role: Role;
  states: string[];
  cities: string[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<ArticleInput>(article ? fromArticle(article) : empty);
  const [tags, setTags] = useState(article?.tags.join(", ") || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [media, setMedia] = useState<ImageMeta[]>([]);
  const [picker, setPicker] = useState<"featured" | "gallery" | null>(null);
  const parents = categories.filter((category) => !category.parentId);
  const children = categories.filter((category) => category.parentId === form.categoryId);
  const seoOnly = role === "seo";
  const canPublish = can(role, "news.publish");
  const canReview = can(role, "news.review");

  const payload = useMemo(() => ({ ...form, tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean) }), [form, tags]);

  async function submit(intent: ArticleInput["intent"]) {
    setPending(true);
    setError("");
    const result = await saveArticleAction({ ...payload, intent });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setMessage(result.message || "Saved");
    if (result.data?.id && !form.id) router.replace(`/admin/news/${result.data.id}`);
    else router.refresh();
  }

  useEffect(() => {
    if (!form.id || article?.status !== "draft" || seoOnly) return;
    const timer = setTimeout(() => {
      saveArticleAction({ ...payload, intent: "save" }).then((result) => {
        if (result.ok) setMessage("Draft autosaved");
      });
    }, 8000);
    return () => clearTimeout(timer);
  }, [payload, form.id, article?.status, seoOnly]);

  async function openPicker(target: "featured" | "gallery") {
    setMedia(await listMediaAction("image"));
    setPicker(target);
  }

  async function upload(file: File) {
    const body = new FormData();
    body.set("file", file);
    body.set("folder", "stories");
    const response = await fetch("/api/upload", { method: "POST", body });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Upload failed");
      return;
    }
    const image = { url: data.url, alt: data.alt || form.headline, width: data.width, height: data.height };
    if (picker === "gallery") setForm((current) => ({ ...current, gallery: [...current.gallery, image] }));
    else setForm((current) => ({ ...current, featuredImage: image }));
    setPicker(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="grid gap-4">
        <label data-tour="headline" className="text-sm font-semibold">Headline
          <input disabled={seoOnly} value={form.headline} onChange={(event) => setForm({ ...form, headline: event.target.value })} className="mt-1 w-full border border-line px-3 py-2 font-serif text-2xl" />
        </label>
        <label data-tour="excerpt" className="text-sm font-semibold">Short description
          <textarea disabled={seoOnly} value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} rows={3} className="mt-1 w-full border border-line px-3 py-2" />
        </label>
        <div data-tour="story">
          <p className="mb-1 text-sm font-semibold">Story</p>
          {seoOnly ? <div className="story border border-line bg-white p-3" dangerouslySetInnerHTML={{ __html: form.content }} /> : <RichEditor value={form.content} onChange={(content) => setForm({ ...form, content })} />}
        </div>
        <div data-tour="media" className="grid gap-3">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-sm">URL slug<input value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className="mt-1 w-full border border-line px-3 py-2" /></label>
          <label className="text-sm">YouTube or video URL<input disabled={seoOnly} value={form.videoUrl} onChange={(event) => setForm({ ...form, videoUrl: event.target.value })} placeholder="https://www.youtube.com/watch?v=..." className="mt-1 w-full border border-line px-3 py-2" /><span className="mt-1 block text-xs text-muted">A YouTube link plays on the story page and the homepage video block. Hindi and English text both display as written.</span></label>
        </div>
        <div className="border border-line bg-white p-3">
          <div className="flex items-center justify-between"><p className="font-semibold">Featured image</p><button type="button" className="text-sm text-signal" onClick={() => openPicker("featured")}>Choose</button></div>
          {form.featuredImage ? <img src={form.featuredImage.url} alt={form.featuredImage.alt} className="mt-2 max-h-48" /> : <p className="mt-2 text-sm text-muted">No image selected.</p>}
          {form.featuredImage ? <label className="mt-2 block text-sm">Alt text<input value={form.featuredImage.alt} onChange={(event) => setForm({ ...form, featuredImage: { ...form.featuredImage!, alt: event.target.value } })} className="mt-1 w-full border border-line px-3 py-2" /></label> : null}
          {form.featuredImage ? <button type="button" className="mt-2 text-sm font-semibold text-signal" onClick={() => setForm({ ...form, featuredImage: null })}>Remove image</button> : null}
        </div>
        <div className="border border-line bg-white p-3">
          <div className="flex items-center justify-between"><p className="font-semibold">Gallery</p><button type="button" className="text-sm text-signal" onClick={() => openPicker("gallery")}>Add image</button></div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {form.gallery.map((image) => (
              <div key={image.url} className="relative">
                <img src={image.url} alt={image.alt} className="h-20 w-full object-cover" />
                <button type="button" className="mt-1 text-xs font-semibold text-signal" onClick={() => setForm({ ...form, gallery: form.gallery.filter((item) => item.url !== image.url) })}>Remove</button>
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>
      <aside data-tour="sidebar" className="grid h-fit gap-3 border border-line bg-white p-4">
        <p className="text-sm">Status: <strong>{article?.status || "draft"}</strong>{article?.isSample ? " · sample" : ""}</p>
        {error ? <p className="text-sm text-signal" role="alert">{error}</p> : null}
        {message ? <p className="text-sm text-emerald-700" role="status">{message}</p> : null}
        <label className="text-sm">Language
          <select disabled={seoOnly} value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value as "hi" | "en" })} className="mt-1 w-full border border-line px-2 py-2">
            <option value="hi">Hindi</option><option value="en">English</option>
          </select>
        </label>
        <label className="text-sm">Category
          <select disabled={seoOnly} value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value, subcategoryId: "" })} className="mt-1 w-full border border-line px-2 py-2">
            <option value="">Select</option>
            {parents.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="text-sm">Subcategory
          <select disabled={seoOnly} value={form.subcategoryId} onChange={(event) => setForm({ ...form, subcategoryId: event.target.value })} className="mt-1 w-full border border-line px-2 py-2">
            <option value="">None</option>
            {children.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
        <label className="text-sm">State<input disabled={seoOnly} list="states" value={form.state} onChange={(event) => setForm({ ...form, state: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <label className="text-sm">City<input disabled={seoOnly} list="cities" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <datalist id="states">{states.map((state) => <option key={state} value={state} />)}</datalist>
        <datalist id="cities">{cities.map((city) => <option key={city} value={city} />)}</datalist>
        {can(role, "news.edit") ? (
          <label className="text-sm">Reporter
            <select value={form.authorId} onChange={(event) => setForm({ ...form, authorId: event.target.value })} className="mt-1 w-full border border-line px-2 py-2">
              <option value="">Myself</option>
              {authors.map((author) => <option key={author.id} value={author.id}>{author.name}</option>)}
            </select>
          </label>
        ) : null}
        <label className="text-sm">Tags<input disabled={seoOnly} value={tags} onChange={(event) => setTags(event.target.value)} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <label className="text-sm">SEO title <span className="text-muted">{form.seoTitle.length}/70</span><input value={form.seoTitle} maxLength={70} onChange={(event) => setForm({ ...form, seoTitle: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <label className="text-sm">SEO description <span className="text-muted">{form.seoDescription.length}/160</span><textarea value={form.seoDescription} maxLength={200} onChange={(event) => setForm({ ...form, seoDescription: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <label className="text-sm">Focus keyword<input value={form.focusKeyword} onChange={(event) => setForm({ ...form, focusKeyword: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <label className="text-sm">Canonical URL<input value={form.canonicalUrl} onChange={(event) => setForm({ ...form, canonicalUrl: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        {form.focusKeyword ? <p className="text-xs text-muted">{form.headline.toLowerCase().includes(form.focusKeyword.toLowerCase()) ? "Focus keyword is in the headline." : "Focus keyword is not in the headline."}</p> : null}
        {canPublish || canReview ? (
          <div data-tour="flags" className="grid grid-cols-2 gap-2 text-sm">
            {(["isFeatured", "isBreaking", "isTrending", "isEditorsPick"] as const).map((key) => (
              <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.checked })} />{key.replace("is", "")}</label>
            ))}
          </div>
        ) : null}
        <label className="text-sm">Schedule (IST)<input type="datetime-local" value={form.scheduledAt} onChange={(event) => setForm({ ...form, scheduledAt: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <label className="text-sm">Internal note<textarea value={form.editorNote} onChange={(event) => setForm({ ...form, editorNote: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        <label className="text-sm">Public correction<textarea value={form.publicCorrection} onChange={(event) => setForm({ ...form, publicCorrection: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label>
        {canReview ? <label className="text-sm">Rejection reason<textarea value={form.rejectionReason} onChange={(event) => setForm({ ...form, rejectionReason: event.target.value })} className="mt-1 w-full border border-line px-2 py-2" /></label> : null}
        <div data-tour="actions" className="grid gap-2">
          <button type="button" disabled={pending} onClick={() => submit("save")} className="bg-ink px-3 py-2 text-sm font-semibold text-white">Save</button>
          {!seoOnly && can(role, "news.submit") ? <button type="button" disabled={pending} onClick={() => submit("submit")} className="border border-ink px-3 py-2 text-sm">Submit for review</button> : null}
          {canReview ? <button type="button" disabled={pending} onClick={() => submit("approve")} className="border px-3 py-2 text-sm">Approve</button> : null}
          {canReview ? <button type="button" disabled={pending} onClick={() => submit("correction")} className="border px-3 py-2 text-sm">Request correction</button> : null}
          {canReview ? <button type="button" disabled={pending} onClick={() => submit("reject")} className="border px-3 py-2 text-sm text-signal">Reject</button> : null}
          {canPublish ? <button type="button" disabled={pending} onClick={() => submit("publish")} className="bg-signal px-3 py-2 text-sm font-semibold text-white">Publish</button> : null}
          {can(role, "news.schedule") ? <button type="button" disabled={pending} onClick={() => submit("schedule")} className="border px-3 py-2 text-sm">Schedule</button> : null}
          {can(role, "news.delete") ? <button type="button" disabled={pending} onClick={() => submit("archive")} className="border px-3 py-2 text-sm">Archive</button> : null}
          {can(role, "news.delete.own") && !can(role, "news.delete") && article && ["draft", "rejected"].includes(article.status) ? <button type="button" disabled={pending} onClick={() => submit("archive")} className="border px-3 py-2 text-sm text-signal">Delete draft</button> : null}
          {form.id ? <a className="text-center text-sm text-signal" href={`/admin/preview/${form.id}`} target="_blank" rel="noreferrer">Preview</a> : null}
        </div>
      </aside>
      {picker ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="max-h-[80vh] w-full max-w-3xl overflow-auto bg-white p-4">
            <div className="flex items-center justify-between"><h2 className="font-serif text-2xl">Media library</h2><button type="button" onClick={() => setPicker(null)}>Close</button></div>
            <label className="mt-3 block text-sm">Upload<input type="file" accept="image/*" className="mt-1 block" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); }} /></label>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {media.map((item) => (
                <button type="button" key={item.url} onClick={() => { if (picker === "gallery") setForm((current) => ({ ...current, gallery: [...current.gallery, item] })); else setForm((current) => ({ ...current, featuredImage: item })); setPicker(null); }}>
                  <img src={item.url} alt={item.alt} className="h-24 w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
