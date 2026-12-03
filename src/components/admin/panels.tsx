"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  bulkArticlesAction,
  deleteAdAction,
  deleteBreakingAction,
  deleteCategoryAction,
  deleteMediaAction,
  moderateCommentAction,
  removeSampleAction,
  saveAdAction,
  saveBreakingAction,
  saveCategoryAction,
  saveHomepageAction,
  saveLiveAction,
  savePageAction,
  saveSettingsAction,
  saveUserAction,
  setMessageStatusAction,
  setUserActiveAction,
  updateMediaAction,
} from "@/server/actions";
import { AD_PLACEMENTS, STATUS_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { AdDTO, AdminArticle, BreakingDTO, CategoryDTO, CommentDTO, LiveDTO, MediaDTO, MessageDTO, PageDTO, Paged, SettingsDTO, UserDTO } from "@/lib/types";

function Note({ text }: { text: string }) {
  if (!text) return null;
  return <p className="text-sm" role="status">{text}</p>;
}

export function NewsTable({ data, canPublish, canDelete, canCreate, query }: { data: Paged<AdminArticle>; canPublish: boolean; canDelete: boolean; canCreate: boolean; query: { q: string; status: string; page: number; trash?: boolean; sort: string } }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const listQuery = `q=${encodeURIComponent(query.q)}&status=${query.status}&sort=${query.sort}${query.trash ? "&trash=1" : ""}`;
  async function run(action: "publish" | "archive" | "delete" | "restore") {
    const result = await bulkArticlesAction(selected, action);
    setNote(result.ok ? result.message || "Done" : result.error);
    if (result.ok) { setSelected([]); router.refresh(); }
  }
  return (
    <div>
      <form className="mb-4 flex flex-wrap gap-2" action="/admin/news">
        {query.trash ? <input type="hidden" name="trash" value="1" /> : null}
        <input name="q" defaultValue={query.q} placeholder="Search headline" className="border border-line px-3 py-2" />
        <select name="status" className="border border-line px-3 py-2" defaultValue={query.status}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select name="sort" className="border border-line px-3 py-2" defaultValue={query.sort}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="updated">Recently edited</option>
          <option value="published">Latest published</option>
        </select>
        <button className="bg-ink px-3 py-2 text-sm text-white">Filter</button>
        {canCreate ? <Link href="/admin/news/new" className="bg-signal px-3 py-2 text-sm text-white">Create news</Link> : null}
      </form>
      <Note text={note} />
      {selected.length ? (
        <div className="my-3 flex flex-wrap gap-2">
          {canPublish ? <button type="button" onClick={() => run("publish")} className="border px-3 py-1 text-sm">Publish</button> : null}
          {canDelete ? <button type="button" onClick={() => run("archive")} className="border px-3 py-1 text-sm">Archive</button> : null}
          {canDelete ? <button type="button" onClick={() => run("delete")} className="border px-3 py-1 text-sm">Delete</button> : null}
          {canDelete ? <button type="button" onClick={() => run("restore")} className="border px-3 py-1 text-sm">Restore</button> : null}
        </div>
      ) : null}
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-paper"><tr><th className="p-2"></th><th className="p-2">Headline</th><th className="p-2">Uploaded</th><th className="p-2">Status</th><th className="p-2">Views</th><th></th></tr></thead>
          <tbody>
            {data.items.map((article) => (
              <tr key={article.id} className="border-t border-line">
                <td className="p-2"><input type="checkbox" checked={selected.includes(article.id)} onChange={(event) => setSelected(event.target.checked ? [...selected, article.id] : selected.filter((id) => id !== article.id))} /></td>
                <td className="p-2"><Link href={`/admin/news/${article.id}`} className="font-semibold hover:text-signal">{article.headline}</Link><p className="text-xs text-muted">{article.authorName}{article.isSample ? " · sample" : ""}</p></td>
                <td className="p-2 whitespace-nowrap text-xs text-muted">{formatDate(article.createdAt, "en") || "—"}</td>
                <td className="p-2">{STATUS_LABELS[article.status]}</td>
                <td className="p-2">{article.views}</td>
                <td className="p-2 whitespace-nowrap">
                  <Link href={`/admin/news/${article.id}`} className="mr-3 font-semibold text-signal">Edit</Link>
                  <Link href={`/admin/preview/${article.id}`} target="_blank" rel="noopener noreferrer">Preview</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-muted">
        <p>{data.total} stories</p>
        <span className="flex gap-3">
          {query.page > 1 ? <Link href={`/admin/news?page=${query.page - 1}&${listQuery}`}>Previous</Link> : null}
          {query.page < data.pages ? <Link href={`/admin/news?page=${query.page + 1}&${listQuery}`}>Next</Link> : null}
        </span>
      </div>
    </div>
  );
}

export function CategoryManager({ categories }: { categories: CategoryDTO[] }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [edit, setEdit] = useState<CategoryDTO | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  function openEdit(category: CategoryDTO | null) {
    setEdit(category);
    setImageUrl(category?.image || "");
  }
  async function uploadIcon(file: File) {
    const body = new FormData();
    body.set("file", file);
    body.set("folder", "categories");
    const response = await fetch("/api/upload", { method: "POST", body });
    const data = await response.json();
    if (!response.ok) setNote(data.error || "Upload failed");
    else { setImageUrl(data.url); setNote("Category image uploaded."); }
  }
  async function onSubmit(formData: FormData) {
    const result = await saveCategoryAction({
      id: formData.get("id"),
      name: formData.get("name"),
      nameHi: formData.get("nameHi"),
      slug: formData.get("slug"),
      description: formData.get("description"),
      image: formData.get("image"),
      parentId: formData.get("parentId"),
      seoTitle: formData.get("seoTitle"),
      seoDescription: formData.get("seoDescription"),
      order: formData.get("order"),
      showInMenu: formData.get("showInMenu") === "on",
      showOnHomepage: formData.get("showOnHomepage") === "on",
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
    if (result.ok) { setEdit(null); setImageUrl(""); router.refresh(); }
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form key={edit?.id || "new"} action={onSubmit} className="grid gap-2 border border-line bg-white p-4">
        <h2 className="font-serif text-2xl">{edit ? "Edit category" : "New category"}</h2>
        <input name="id" type="hidden" defaultValue={edit?.id || ""} />
        <input name="name" required defaultValue={edit?.name || ""} placeholder="Name" className="border px-3 py-2" />
        <input name="nameHi" defaultValue={edit?.nameHi || ""} placeholder="Hindi name" className="border px-3 py-2" />
        <input name="slug" defaultValue={edit?.slug || ""} placeholder="Slug" className="border px-3 py-2" />
        <textarea name="description" defaultValue={edit?.description || ""} placeholder="Description" className="border px-3 py-2" />
        <input name="image" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="Category image URL" className="border px-3 py-2" />
        <label className="text-sm">Upload icon or image<input type="file" accept="image/*" className="mt-1 block" onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadIcon(file); }} /></label>
        {imageUrl ? <img src={imageUrl} alt="" className="h-16 w-16 object-cover" /> : null}
        <select name="parentId" defaultValue={edit?.parentId || ""} className="border px-3 py-2"><option value="">Top-level category</option>{categories.filter((item) => !item.parentId && item.id !== edit?.id).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
        <input name="seoTitle" defaultValue={edit?.seoTitle || ""} placeholder="SEO title" className="border px-3 py-2" />
        <input name="seoDescription" defaultValue={edit?.seoDescription || ""} placeholder="SEO description" className="border px-3 py-2" />
        <input name="order" type="number" defaultValue={edit?.order || 0} className="border px-3 py-2" />
        <label className="text-sm"><input name="showInMenu" type="checkbox" defaultChecked={edit ? edit.showInMenu : true} /> Show in menu</label>
        <label className="text-sm"><input name="showOnHomepage" type="checkbox" defaultChecked={edit?.showOnHomepage} /> Show on homepage</label>
        <button className="bg-ink px-3 py-2 text-white">Save category</button>
        {edit ? <button type="button" className="text-sm" onClick={() => openEdit(null)}>Cancel edit</button> : null}
        <Note text={note} />
      </form>
      <ul className="divide-y border border-line bg-white">
        {categories.map((category) => (
          <li key={category.id} className="flex items-center justify-between gap-3 p-3">
            <span>{category.parentId ? "— " : ""}{category.name} <span className="text-muted">/{category.slug}</span></span>
            <span className="flex gap-3 text-sm"><button type="button" onClick={() => openEdit(category)}>Edit</button><button type="button" className="text-signal" onClick={async () => { const result = await deleteCategoryAction(category.id); setNote(result.ok ? result.message || "Deleted" : result.error); if (result.ok) router.refresh(); }}>Delete</button></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function UserManager({ users, fixedRole }: { users: UserDTO[]; fixedRole?: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [edit, setEdit] = useState<UserDTO | null>(null);
  async function onSubmit(formData: FormData) {
    const result = await saveUserAction({
      id: formData.get("id"),
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      role: fixedRole || formData.get("role"),
      active: formData.get("active") === "on",
      phone: formData.get("phone"),
      bio: formData.get("bio"),
      photo: formData.get("photo"),
      designation: formData.get("designation"),
      state: formData.get("state"),
      city: formData.get("city"),
      slug: formData.get("slug"),
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
    if (result.ok) { setEdit(null); router.refresh(); }
  }
  return (
    <div className="grid gap-6">
      <form key={edit?.id || "new"} action={onSubmit} className="grid gap-2 border border-line bg-white p-4 md:grid-cols-2">
        <input name="id" type="hidden" defaultValue={edit?.id || ""} />
        <input name="name" required defaultValue={edit?.name || ""} placeholder="Name" className="border px-3 py-2" />
        <input name="email" type="email" required defaultValue={edit?.email || ""} placeholder="Email" className="border px-3 py-2" />
        <input name="password" type="password" placeholder={edit ? "New password, optional" : "Password"} className="border px-3 py-2" />
        {fixedRole ? <input name="role" type="hidden" value={fixedRole} /> : (
          <select name="role" defaultValue={edit?.role || "reporter"} className="border px-3 py-2">{["reporter", "editor", "seo", "ads", "admin", "user", ...(edit?.role === "superadmin" ? ["superadmin"] : [])].map((role) => <option key={role}>{role}</option>)}</select>
        )}
        <input name="phone" defaultValue={edit?.phone || ""} placeholder="Phone" className="border px-3 py-2" />
        <input name="designation" defaultValue={edit?.designation || ""} placeholder="Designation" className="border px-3 py-2" />
        <input name="state" defaultValue={edit?.state || ""} placeholder="State" className="border px-3 py-2" />
        <input name="city" defaultValue={edit?.city || ""} placeholder="City" className="border px-3 py-2" />
        <input name="slug" defaultValue={edit?.slug || ""} placeholder="Profile slug" className="border px-3 py-2" />
        <input name="photo" defaultValue={edit?.photo || ""} placeholder="Photo URL" className="border px-3 py-2" />
        <textarea name="bio" defaultValue={edit?.bio || ""} placeholder="Bio" className="border px-3 py-2 md:col-span-2" />
        <label className="text-sm"><input name="active" type="checkbox" defaultChecked={edit ? edit.active : true} /> Active</label>
        <button className="bg-ink px-3 py-2 text-white md:col-span-2">Save account</button>
        <Note text={note} />
      </form>
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full text-sm"><thead><tr><th className="p-2 text-left">Name</th><th className="p-2">Role</th><th className="p-2">Stories</th><th></th></tr></thead>
          <tbody>{users.map((user) => (
            <tr key={user.id} className="border-t"><td className="p-2">{user.name}<p className="text-xs text-muted">{user.email}</p></td><td className="p-2">{user.role}</td><td className="p-2">{user.articleCount || 0}</td><td className="p-2"><button type="button" className="mr-3" onClick={() => setEdit(user)}>Edit</button><button type="button" onClick={async () => { const result = await setUserActiveAction(user.id, !user.active); setNote(result.ok ? result.message || "Updated" : result.error); if (result.ok) router.refresh(); }}>{user.active ? "Deactivate" : "Activate"}</button></td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

export function BreakingManager({ items }: { items: BreakingDTO[] }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  async function onSubmit(formData: FormData) {
    const result = await saveBreakingAction({
      headline: formData.get("headline"),
      href: formData.get("href"),
      priority: formData.get("priority"),
      startsAt: formData.get("startsAt"),
      endsAt: formData.get("endsAt"),
      active: formData.get("active") === "on",
      language: formData.get("language"),
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
    if (result.ok) router.refresh();
  }
  return (
    <div>
      <form action={onSubmit} className="grid gap-2 border border-line bg-white p-4 md:grid-cols-2">
        <input name="headline" required placeholder="Headline" className="border px-3 py-2 md:col-span-2" />
        <input name="href" placeholder="/news/slug or https://" className="border px-3 py-2" />
        <input name="priority" type="number" defaultValue={0} className="border px-3 py-2" />
        <input name="startsAt" type="datetime-local" className="border px-3 py-2" />
        <input name="endsAt" type="datetime-local" className="border px-3 py-2" />
        <select name="language" className="border px-3 py-2"><option value="both">Hindi and English</option><option value="hi">Hindi</option><option value="en">English</option></select>
        <label className="text-sm"><input name="active" type="checkbox" defaultChecked /> Active</label>
        <button className="bg-ink px-3 py-2 text-white">Add to ticker</button>
        <Note text={note} />
      </form>
      <ul className="mt-4 divide-y border border-line bg-white">{items.map((item) => <li key={item.id} className="flex justify-between gap-3 p-3"><span>{item.headline}</span><button type="button" onClick={async () => { await deleteBreakingAction(item.id); router.refresh(); }}>Remove</button></li>)}</ul>
    </div>
  );
}

export function LiveManager({ items }: { items: LiveDTO[] }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  async function onSubmit(formData: FormData) {
    const result = await saveLiveAction({
      id: formData.get("id"),
      title: formData.get("title"),
      description: formData.get("description"),
      streamUrl: formData.get("streamUrl"),
      active: formData.get("active") === "on",
      isLive: formData.get("isLive") === "on",
      thumbnail: formData.get("thumbnail"),
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
    if (result.ok) router.refresh();
  }
  return (
    <div>
      <form action={onSubmit} className="grid gap-2 border border-line bg-white p-4">
        <input name="title" required placeholder="Title" className="border px-3 py-2" />
        <textarea name="description" placeholder="Description" className="border px-3 py-2" />
        <input name="streamUrl" placeholder="YouTube or .m3u8/.mp4 URL" className="border px-3 py-2" />
        <input name="thumbnail" placeholder="Thumbnail URL" className="border px-3 py-2" />
        <label className="text-sm"><input name="active" type="checkbox" /> Show on the site</label>
        <label className="text-sm"><input name="isLive" type="checkbox" /> Mark as live</label>
        <button className="w-fit bg-ink px-3 py-2 text-white">Save stream</button>
        <Note text={note} />
      </form>
      <ul className="mt-4 space-y-2">{items.map((item) => <li key={item.id} className="border bg-white p-3">{item.title} {item.active ? "· on" : "· off"}</li>)}</ul>
    </div>
  );
}

export function AdManager({ items }: { items: AdDTO[] }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  async function upload(file: File) {
    const body = new FormData();
    body.set("file", file);
    body.set("folder", "ads");
    const response = await fetch("/api/upload", { method: "POST", body });
    const data = await response.json();
    if (!response.ok) setNote(data.error || "Upload failed");
    else { setImageUrl(data.url); setNote("Image uploaded."); }
  }
  async function onSubmit(formData: FormData) {
    const result = await saveAdAction({
      name: formData.get("name"),
      placement: formData.get("placement"),
      imageUrl: formData.get("imageUrl"),
      linkUrl: formData.get("linkUrl"),
      alt: formData.get("alt"),
      startsAt: formData.get("startsAt"),
      endsAt: formData.get("endsAt"),
      active: formData.get("active") === "on",
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
    if (result.ok) router.refresh();
  }
  return (
    <div>
      <form action={onSubmit} className="grid gap-2 border border-line bg-white p-4 md:grid-cols-2">
        <input name="name" required placeholder="Campaign name" className="border px-3 py-2" />
        <select name="placement" className="border px-3 py-2">{AD_PLACEMENTS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
        <input name="imageUrl" required value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="Image URL" className="border px-3 py-2" />
        <label className="text-sm">Upload image<input type="file" accept="image/*" className="mt-1 block" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); }} /></label>
        <input name="linkUrl" required placeholder="Click URL" className="border px-3 py-2" />
        <input name="alt" placeholder="Alt text" className="border px-3 py-2" />
        <input name="startsAt" type="datetime-local" className="border px-3 py-2" />
        <input name="endsAt" type="datetime-local" className="border px-3 py-2" />
        <label className="text-sm"><input name="active" type="checkbox" defaultChecked /> Enabled</label>
        <button className="bg-ink px-3 py-2 text-white">Save advertisement</button>
        <Note text={note} />
      </form>
      <ul className="mt-4 divide-y border bg-white">{items.map((item) => <li key={item.id} className="flex justify-between p-3"><span>{item.name} · {item.impressions} views · {item.clicks} clicks</span><button type="button" onClick={async () => { await deleteAdAction(item.id); router.refresh(); }}>Remove</button></li>)}</ul>
    </div>
  );
}

export function PageManager({ page }: { page?: PageDTO }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  async function onSubmit(formData: FormData) {
    const result = await savePageAction({
      id: page?.id,
      title: formData.get("title"),
      slug: formData.get("slug"),
      content: formData.get("content"),
      seoTitle: formData.get("seoTitle"),
      seoDescription: formData.get("seoDescription"),
      footerGroup: formData.get("footerGroup"),
      showInFooter: formData.get("showInFooter") === "on",
      status: formData.get("status"),
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
    if (result.ok && result.data && "id" in result.data) router.push(`/admin/pages/${(result.data as { id: string }).id}`);
    else router.refresh();
  }
  return (
    <form action={onSubmit} className="grid gap-2">
      <input name="title" required defaultValue={page?.title} placeholder="Title" className="border px-3 py-2" />
      <input name="slug" defaultValue={page?.slug} placeholder="Slug" className="border px-3 py-2" />
      <textarea name="content" required defaultValue={page?.content} rows={14} className="border px-3 py-2 font-mono text-sm" />
      <input name="seoTitle" defaultValue={page?.seoTitle} placeholder="SEO title" className="border px-3 py-2" />
      <textarea name="seoDescription" defaultValue={page?.seoDescription} placeholder="SEO description" className="border px-3 py-2" />
      <select name="footerGroup" defaultValue={page?.footerGroup || "company"} className="border px-3 py-2"><option value="company">Company</option><option value="policy">Policy</option></select>
      <select name="status" defaultValue={page?.status || "published"} className="border px-3 py-2"><option value="published">Published</option><option value="draft">Draft</option></select>
      <label className="text-sm"><input name="showInFooter" type="checkbox" defaultChecked={page?.showInFooter !== false} /> Show in footer</label>
      <button className="w-fit bg-ink px-3 py-2 text-white">Save page</button>
      <Note text={note} />
    </form>
  );
}

export function SettingsForm({ settings }: { settings: SettingsDTO }) {
  const [note, setNote] = useState("");
  async function onSubmit(formData: FormData) {
    const result = await saveSettingsAction({
      ...settings,
      siteName: formData.get("siteName"),
      tagline: formData.get("tagline"),
      logoUrl: formData.get("logoUrl"),
      faviconUrl: formData.get("faviconUrl"),
      languageDefault: formData.get("languageDefault"),
      contactEmail: formData.get("contactEmail"),
      contactPhone: formData.get("contactPhone"),
      address: formData.get("address"),
      grievanceOfficer: formData.get("grievanceOfficer"),
      editorName: formData.get("editorName"),
      ownerName: formData.get("ownerName"),
      footerAbout: formData.get("footerAbout"),
      gaMeasurementId: formData.get("gaMeasurementId"),
      socials: {
        facebook: formData.get("facebook"),
        twitter: formData.get("twitter"),
        instagram: formData.get("instagram"),
        youtube: formData.get("youtube"),
        whatsapp: formData.get("whatsapp"),
      },
      seo: {
        ...settings.seo,
        title: formData.get("seoTitle"),
        description: formData.get("seoDescription"),
        keywords: formData.get("keywords"),
        ogImage: formData.get("ogImage"),
        googleVerification: formData.get("googleVerification"),
        bingVerification: formData.get("bingVerification"),
      },
    });
    setNote(result.ok ? result.message || "Saved" : result.error);
  }
  const field = (name: string, label: string, value: string) => (
    <label key={name} className="text-sm">{label}<input name={name} defaultValue={value} className="mt-1 w-full border px-3 py-2" /></label>
  );
  return (
    <form action={onSubmit} className="grid gap-3 md:grid-cols-2">
      {field("siteName", "Website name", settings.siteName)}
      {field("tagline", "Tagline", settings.tagline)}
      {field("logoUrl", "Logo URL", settings.logoUrl)}
      {field("faviconUrl", "Favicon URL", settings.faviconUrl)}
      <label className="text-sm">Default language<select name="languageDefault" defaultValue={settings.languageDefault} className="mt-1 w-full border px-3 py-2"><option value="hi">Hindi</option><option value="en">English</option></select></label>
      {field("contactEmail", "Contact email", settings.contactEmail)}
      {field("contactPhone", "Phone", settings.contactPhone)}
      {field("address", "Address", settings.address)}
      {field("editorName", "Editor name", settings.editorName)}
      {field("ownerName", "Owner / publisher", settings.ownerName)}
      {field("grievanceOfficer", "Grievance officer", settings.grievanceOfficer)}
      {field("gaMeasurementId", "GA4 measurement ID", settings.gaMeasurementId)}
      {field("facebook", "Facebook", settings.socials.facebook)}
      {field("twitter", "X / Twitter", settings.socials.twitter)}
      {field("instagram", "Instagram", settings.socials.instagram)}
      {field("youtube", "YouTube", settings.socials.youtube)}
      {field("whatsapp", "WhatsApp", settings.socials.whatsapp)}
      {field("seoTitle", "Default SEO title", settings.seo.title)}
      {field("seoDescription", "Default SEO description", settings.seo.description)}
      {field("keywords", "Keywords", settings.seo.keywords)}
      {field("ogImage", "Social image URL", settings.seo.ogImage)}
      {field("googleVerification", "Google Search Console code", settings.seo.googleVerification)}
      {field("bingVerification", "Bing verification code", settings.seo.bingVerification)}
      <label className="text-sm md:col-span-2">Footer text<textarea name="footerAbout" defaultValue={settings.footerAbout} className="mt-1 w-full border px-3 py-2" /></label>
      <p className="text-sm text-muted md:col-span-2">Leave legal fields empty until you have the real publisher details. Do not invent registration numbers.</p>
      <button className="w-fit bg-ink px-3 py-2 text-white">Save settings</button>
      <Note text={note} />
    </form>
  );
}

const SECTION_HELP: Record<string, string> = {
  ticker: "Menu ke neeche chalti hui breaking line.",
  hero: "Badi lead story, side stories aur taaza khabrein.",
  latest: "Latest list jo lead ke baad aati hai.",
  trending: "Sabse zyada padhi hui khabrein.",
  editors: "Editor's pick wali list.",
  categories: "National, politics, sports jaise bhari sections.",
  states: "Rajya aur sheher ki khabrein.",
  videos: "YouTube ya video wali khabar.",
  live: "Live TV player, jab stream on ho.",
  popular: "Popular stories ki list.",
  newsletter: "Email aur social follow box.",
  ads: "Homepage ke advertisement slots.",
};

export function HomepageManager({ sections }: { sections: SettingsDTO["homepageSections"] }) {
  const [items, setItems] = useState(sections);
  const [note, setNote] = useState("");
  function move(index: number, direction: -1 | 1) {
    const next = [...items];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next.map((item, order) => ({ ...item, order })));
  }
  return (
    <div>
      <ul className="grid gap-2">
        {items.map((item, index) => (
          <li key={item.key} className="grid items-center gap-3 border border-[#eee] bg-white p-3 shadow-sm sm:grid-cols-[minmax(0,1fr)_auto]">
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1" checked={item.visible} onChange={(event) => setItems(items.map((row) => row.key === item.key ? { ...row, visible: event.target.checked } : row))} />
              <span>
                <span className="block font-bold">{item.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{SECTION_HELP[item.key] || "Homepage par yeh block."}</span>
              </span>
            </label>
            <span className="flex gap-2">
              <button type="button" className="border border-line px-3 py-1 text-sm" onClick={() => move(index, -1)}>Up</button>
              <button type="button" className="border border-line px-3 py-1 text-sm" onClick={() => move(index, 1)}>Down</button>
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-4 bg-signal px-4 py-2 font-semibold text-white" onClick={async () => { const result = await saveHomepageAction(items.map((item, order) => ({ ...item, order }))); setNote(result.ok ? result.message || "Saved" : result.error); }}>Save order</button>
      <Note text={note} />
    </div>
  );
}

export function CommentModeration({ items }: { items: CommentDTO[] }) {
  const router = useRouter();
  return (
    <ul className="space-y-3">{items.map((item) => (
      <li key={item.id} className="border bg-white p-3">
        <p className="text-xs text-muted">{item.status} · {item.articleHeadline}</p>
        <p className="font-semibold">{item.name}</p>
        <p>{item.body}</p>
        <div className="mt-2 flex gap-2 text-sm">
          {(["approved", "rejected", "spam"] as const).map((status) => <button key={status} type="button" onClick={async () => { await moderateCommentAction(item.id, status); router.refresh(); }}>{status}</button>)}
        </div>
      </li>
    ))}</ul>
  );
}

export function MessageList({ items }: { items: MessageDTO[] }) {
  const router = useRouter();
  return <ul className="space-y-3">{items.map((item) => <li key={item.id} className="border bg-white p-3"><p className="font-semibold">{item.subject}</p><p className="text-sm">{item.name} · {item.email}</p><p className="mt-2">{item.message}</p><button type="button" className="mt-2 text-sm" onClick={async () => { await setMessageStatusAction(item.id, item.status === "new" ? "read" : "archived"); router.refresh(); }}>{item.status === "new" ? "Mark read" : "Archive"}</button></li>)}</ul>;
}

export function MediaLibrary({ items }: { items: MediaDTO[] }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  async function upload(file: File) {
    const body = new FormData();
    body.set("file", file);
    body.set("folder", "media");
    const response = await fetch("/api/upload", { method: "POST", body });
    const data = await response.json();
    setNote(response.ok ? "Uploaded" : data.error || "Upload failed");
    if (response.ok) router.refresh();
  }
  return (
    <div>
      <label className="mb-4 block text-sm">Upload image or video<input type="file" accept="image/*,video/mp4,video/webm" className="mt-1 block" onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); }} /></label>
      <Note text={note} />
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <form key={item.id} className="border bg-white p-2" onSubmit={async (event) => { event.preventDefault(); const form = new FormData(event.currentTarget); await updateMediaAction(item.id, String(form.get("alt") || ""), form.get("showInGallery") === "on"); setNote("Updated"); router.refresh(); }}>
            {item.type === "image" ? <img src={item.url} alt={item.alt} className="h-32 w-full object-cover" /> : <p className="p-4 text-sm">Video</p>}
            <input name="alt" defaultValue={item.alt} placeholder="Alt text" className="mt-2 w-full border px-2 py-1 text-sm" />
            <label className="mt-1 block text-xs"><input name="showInGallery" type="checkbox" defaultChecked={item.showInGallery} /> Photo gallery</label>
            <div className="mt-2 flex gap-2 text-sm"><button className="border px-2 py-1">Save</button><button type="button" onClick={async () => { await deleteMediaAction(item.id); router.refresh(); }}>Delete</button></div>
          </form>
        ))}
      </div>
    </div>
  );
}

export function SampleButton() {
  const router = useRouter();
  const [note, setNote] = useState("");
  return <div><button type="button" className="border px-3 py-2 text-sm" onClick={async () => { if (!confirm("Remove seeded sample stories?")) return; const result = await removeSampleAction(); setNote(result.ok ? result.message || "Removed" : result.error); if (result.ok) router.refresh(); }}>Remove sample stories</button><Note text={note} /></div>;
}

